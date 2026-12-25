import ApiError from "./apiError.js";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_TIMEOUT_MS = 45000;
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

function stripCodeFences(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function extractCandidateText(payload) {
  const candidate = payload?.candidates?.[0];
  if (!candidate) {
    const blockReason = payload?.promptFeedback?.blockReason;
    throw new ApiError(
      blockReason
        ? `Gemini blocked the request (${blockReason})`
        : "Gemini returned no candidates",
      502
    );
  }

  const parts = candidate?.content?.parts;
  const text = Array.isArray(parts)
    ? parts
        .filter((part) => typeof part?.text === "string" && !part?.thought)
        .map((part) => part.text)
        .join("")
        .trim()
    : "";

  if (!text) {
    throw new ApiError(
      `Gemini returned an empty response (finishReason: ${candidate.finishReason || "unknown"})`,
      502
    );
  }

  return { text, finishReason: candidate.finishReason || null };
}

/**
 * Calls the Gemini REST API (generateContent) expecting a JSON response.
 * Uses Node's built-in fetch so no extra SDK dependency is needed.
 */
export async function generateJson({
  systemInstruction,
  prompt,
  model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
  temperature = 0.6,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  apiKey = process.env.GEMINI_API_KEY,
  fetchImpl = globalThis.fetch,
}) {
  if (!apiKey) {
    throw new ApiError("GEMINI_API_KEY is not configured on the server", 503);
  }

  const url = `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent`;

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
    },
  };

  if (systemInstruction) {
    body.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  let response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (err?.name === "TimeoutError" || err?.name === "AbortError") {
      throw new ApiError("Gemini request timed out. Please try again.", 504);
    }
    throw new ApiError("Failed to reach Gemini API", 502);
  }

  if (!response.ok) {
    let providerMessage = "";
    try {
      const errBody = await response.json();
      providerMessage = errBody?.error?.message || "";
    } catch {
      providerMessage = "";
    }
    const suffix = providerMessage ? `: ${providerMessage}` : "";
    throw new ApiError(`Gemini API error (${response.status})${suffix}`, 502);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("Gemini returned an invalid HTTP JSON payload", 502);
  }

  const { text, finishReason } = extractCandidateText(payload);

  if (finishReason === "MAX_TOKENS") {
    throw new ApiError("Gemini response was truncated. Please try again.", 502);
  }

  const cleaned = stripCodeFences(text);
  let data;
  try {
    data = JSON.parse(cleaned);
  } catch {
    throw new ApiError("Gemini returned malformed JSON for the itinerary", 502);
  }

  return {
    data,
    model: payload?.modelVersion || model,
    usage: payload?.usageMetadata || null,
  };
}

