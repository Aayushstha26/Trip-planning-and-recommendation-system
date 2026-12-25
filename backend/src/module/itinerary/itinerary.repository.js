import prisma from "../../db/db.js";

const itineraryInclude = {
  destination: {
    select: {
      id: true,
      name: true,
      region: true,
      difficulty: true,
      durationDays: true,
      estimatedBudget: true,
      maxAltitudeM: true,
      imageUrl: true,
      entryPlaceId: true,
    },
  },
  routePlan: true,
  days: {
    orderBy: { dayNumber: "asc" },
    include: {
      items: {
        orderBy: { order: "asc" },
        include: {
          place: {
            select: {
              id: true,
              name: true,
              type: true,
              latitude: true,
              longitude: true,
              altitudeM: true,
            },
          },
        },
      },
    },
  },
};

const itineraryRepository = {
  findGroupForItinerary(groupId) {
    return prisma.group.findUnique({
      where: { id: groupId },
      include: {
        destination: true,
        routePlan: true,
        members: {
          orderBy: { joinedAt: "asc" },
          select: {
            id: true,
            userId: true,
            role: true,
            user: { select: { id: true, name: true } },
            preference: true,
          },
        },
      },
    });
  },

  findGroupMembership(groupId, userId) {
    return prisma.group.findUnique({
      where: { id: groupId },
      select: {
        id: true,
        ownerId: true,
        destinationId: true,
        members: {
          where: { userId },
          select: { id: true, userId: true, role: true },
        },
      },
    });
  },

  findByGroupId(groupId) {
    return prisma.itinerary.findUnique({
      where: { groupId },
      include: itineraryInclude,
    });
  },

  // Replaces any previous itinerary atomically so old days/items are never orphaned
  saveItinerary(groupId, data) {
    return prisma.$transaction(async (tx) => {
      await tx.itinerary.deleteMany({ where: { groupId } });

      return tx.itinerary.create({
        data: {
          groupId,
          destinationId: data.destinationId,
          routePlanId: data.routePlanId ?? null,
          totalDays: data.totalDays,
          estimatedCostPerPerson: data.estimatedCostPerPerson,
          tips: data.tips,
          aiModel: data.aiModel,
          generatedAt: new Date(),
          days: {
            create: data.days.map((day) => ({
              dayNumber: day.dayNumber,
              date: day.date,
              title: day.title,
              summary: day.summary ?? null,
              items: {
                create: day.items.map((item) => ({
                  order: item.order,
                  startTime: item.startTime ?? null,
                  title: item.title,
                  description: item.description ?? null,
                  category: item.category,
                  durationMin: item.durationMin ?? null,
                  estimatedCost: item.estimatedCost ?? 0,
                  placeId: item.placeId ?? null,
                  latitude: item.latitude ?? null,
                  longitude: item.longitude ?? null,
                })),
              },
            })),
          },
        },
        include: itineraryInclude,
      });
    });
  },

  findItemInGroup(groupId, itemId) {
    return prisma.itineraryItem.findFirst({
      where: {
        id: itemId,
        day: { itinerary: { groupId } },
      },
      include: {
        day: {
          select: { itineraryId: true },
        },
      },
    });
  },

  updateItemAndRecalculateCost(itineraryId, itemId, data) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.itineraryItem.update({
        where: { id: itemId },
        data,
      });

      const aggregate = await tx.itineraryItem.aggregate({
        where: { day: { itineraryId } },
        _sum: { estimatedCost: true },
      });

      await tx.itinerary.update({
        where: { id: itineraryId },
        data: {
          estimatedCostPerPerson: aggregate._sum.estimatedCost ?? 0,
        },
      });

      return updated;
    });
  },

  deleteByGroupId(groupId) {
    return prisma.itinerary.delete({ where: { groupId } });
  },
};

export default itineraryRepository;

