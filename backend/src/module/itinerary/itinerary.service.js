import ApiError from "../../common/utils/apiError.js";
import { generateJson } from "../../common/utils/gemini.js";
import {
  aggregatePreferences,
  computeDayDates,
} from "../../algorithm/aggregatePreferences.js";
import itineraryRepository from "./itinerary.repository.js";
import {
  ITINERARY_SYSTEM_INSTRUCTION,
  buildItineraryPrompt,
} from "./itinerary.prompt.js";
import { buildAiItinerarySchema } from "./itinerary.validation.js";

const MAX_AI_ATTEMPTS = 2;

const assertMember = (group, userId) => {
  if (!group.members.some((m) => m.userId === userId)) {
    throw new ApiError("You are not a member of this group", 403);
  }
};

const assertOwner = (group, userId) => {
  if (group.ownerId !== userId) {
    throw new ApiError("Only the group owner can do this", 403);
  }
};

const formatZodIssues = (error) =>
  (error?.issues || [])
    .slice(0, 8)
    .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
    .join("; ");

const pickUsableRoutePlan = (group, includeRoutePlan) => {
  if (!includeRoutePlan || !group.routePlan) return null;

  const entryPlaceId = group.destination?.entryPlaceId;
  if (entryPlaceId && group.routePlan.endPlaceId !== entryPlaceId) {
    return null;
  }

  return group.routePlan;
};

const normalizeAiItinerary = (parsed, { totalDays, startDate }) => {
  const dayDates = computeDayDates(startDate, totalDays);

  const days = [...parsed.days]
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .map((day, dayIndex) => {
      const items = [...day.items]
        .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER))
        .map((item, itemIndex) => ({
          order: itemIndex + 1,
          startTime: item.startTime ?? null,
          title: item.title,
          description: item.description ?? null,
          category: item.category,
          durationMin: item.durationMin ?? null,
          estimatedCost: item.estimatedCost ?? 0,
          placeId: null,
          latitude: item.latitude ?? null,
          longitude: item.longitude ?? null,
        }));

      return {
        dayNumber: dayIndex + 1,
        date: dayDates[dayIndex] ?? null,
        title: day.title,
        summary: day.summary ?? null,
        items,
      };
    });

  const itemCostSum = days.reduce(
    (sum, day) => sum + day.items.reduce((dSum, item) => dSum + (item.estimatedCost || 0), 0),
    0
  );

  const estimatedCostPerPerson =
    itemCostSum > 0 ? itemCostSum : parsed.estimatedCostPerPerson ?? 0;

  return {
    days,
    tips: parsed.tips || [],
    estimatedCostPerPerson,
  };
};

const generateValidatedItinerary = async ({
  destination,
  groupName,
  constraints,
  startDate,
  routePlan,
  pace,
  notes,
}) => {
  const schema = buildAiItinerarySchema(constraints.totalDays);
  let retryFeedback = "";

  for (let attempt = 1; attempt <= MAX_AI_ATTEMPTS; attempt++) {
    const prompt = buildItineraryPrompt({
      destination,
      groupName,
      constraints,
      startDate,
      routePlan,
      pace,
      notes,
      retryFeedback,
    });

    let aiResult;
    try {
      aiResult = await generateJson({
        systemInstruction: ITINERARY_SYSTEM_INSTRUCTION,
        prompt,
      });
    } catch (err) {
      // Retry once if Gemini returned malformed JSON
      const isMalformedJson =
        err.statusCode === 502 && /malformed JSON/i.test(err.message);
      if (isMalformedJson && attempt < MAX_AI_ATTEMPTS) {
        retryFeedback = "Output was not valid JSON. Return strictly valid JSON only.";
        continue;
      }
      throw err;
    }

    const validation = schema.safeParse(aiResult.data);
    if (validation.success) {
      return {
        parsed: validation.data,
        model: aiResult.model,
      };
    }

    retryFeedback = formatZodIssues(validation.error);
    if (attempt === MAX_AI_ATTEMPTS) {
      throw new ApiError(
        `Generated itinerary failed validation: ${retryFeedback}`,
        502
      );
    }
  }
};

const itineraryService = {
  async generateItinerary(
    userId,
    groupId,
    { days, pace = "BALANCED", notes = "", includeRoutePlan = true } = {}
  ) {
    const group = await itineraryRepository.findGroupForItinerary(groupId);
    if (!group) throw new ApiError("Group not found", 404);

    assertMember(group, userId);
    assertOwner(group, userId);

    if (!group.destinationId || !group.destination) {
      throw new ApiError(
        "Select a destination before generating an itinerary",
        409
      );
    }

    const pending = group.members.filter((m) => !m.preference);
    if (pending.length > 0) {
      throw new ApiError(
        "All members must submit preferences first",
        409,
        "",
        pending.map((m) => ({ userId: m.user.id, name: m.user.name }))
      );
    }

    const aggregated = aggregatePreferences(
      group.members.map((m) => m.preference),
      {
        startDate: group.startDate,
        endDate: group.endDate,
        destinationDurationDays: group.destination.durationDays,
      }
    );

    const constraints = days
      ? { ...aggregated, totalDays: days, durationSource: "override" }
      : aggregated;

    const routePlan = pickUsableRoutePlan(group, includeRoutePlan);

    // Call Gemini BEFORE modifying the database so an existing itinerary stays safe on error
    const { parsed, model } = await generateValidatedItinerary({
      destination: group.destination,
      groupName: group.name,
      constraints,
      startDate: group.startDate,
      routePlan,
      pace,
      notes,
    });

    const normalized = normalizeAiItinerary(parsed, {
      totalDays: constraints.totalDays,
      startDate: group.startDate,
    });

    const saved = await itineraryRepository.saveItinerary(groupId, {
      destinationId: group.destination.id,
      routePlanId: routePlan?.id ?? null,
      totalDays: constraints.totalDays,
      estimatedCostPerPerson: normalized.estimatedCostPerPerson,
      tips: normalized.tips,
      aiModel: model,
      days: normalized.days,
    });

    return {
      ...saved,
      isStale: false,
      withinBudget: saved.estimatedCostPerPerson <= constraints.budgetLimit,
      constraintsUsed: constraints,
    };
  },

  async getItinerary(userId, groupId) {
    const group = await itineraryRepository.findGroupMembership(groupId, userId);
    if (!group) throw new ApiError("Group not found", 404);
    if (group.members.length === 0) {
      throw new ApiError("You are not a member of this group", 403);
    }

    const itinerary = await itineraryRepository.findByGroupId(groupId);
    if (!itinerary) {
      throw new ApiError("Itinerary has not been generated for this group yet", 404);
    }

    return {
      ...itinerary,
      isStale: itinerary.destinationId !== group.destinationId,
    };
  },

  async updateItem(userId, groupId, itemId, data) {
    const group = await itineraryRepository.findGroupMembership(groupId, userId);
    if (!group) throw new ApiError("Group not found", 404);
    if (group.members.length === 0) {
      throw new ApiError("You are not a member of this group", 403);
    }
    assertOwner(group, userId);

    const item = await itineraryRepository.findItemInGroup(groupId, itemId);
    if (!item) {
      throw new ApiError("Itinerary item not found in this group", 404);
    }

    await itineraryRepository.updateItemAndRecalculateCost(
      item.day.itineraryId,
      itemId,
      data
    );

    const updatedItinerary = await itineraryRepository.findByGroupId(groupId);
    return {
      ...updatedItinerary,
      isStale: updatedItinerary.destinationId !== group.destinationId,
    };
  },

  async deleteItinerary(userId, groupId) {
    const group = await itineraryRepository.findGroupMembership(groupId, userId);
    if (!group) throw new ApiError("Group not found", 404);
    if (group.members.length === 0) {
      throw new ApiError("You are not a member of this group", 403);
    }
    assertOwner(group, userId);

    const existing = await itineraryRepository.findByGroupId(groupId);
    if (!existing) {
      throw new ApiError("Itinerary has not been generated for this group yet", 404);
    }

    await itineraryRepository.deleteByGroupId(groupId);
  },
};

export default itineraryService;

