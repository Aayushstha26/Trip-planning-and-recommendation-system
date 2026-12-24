import asyncHandler from "../../common/utils/asyncHandler.js";
import itineraryService from "./itinerary.service.js";

export const generateItinerary = asyncHandler(async (req, res) => {
  const itinerary = await itineraryService.generateItinerary(
    req.user.id,
    req.params.id,
    req.body
  );
  res.status(201).json({ success: true, data: itinerary });
});

export const getItinerary = asyncHandler(async (req, res) => {
  const itinerary = await itineraryService.getItinerary(req.user.id, req.params.id);
  res.json({ success: true, data: itinerary });
});

export const updateItineraryItem = asyncHandler(async (req, res) => {
  const itinerary = await itineraryService.updateItem(
    req.user.id,
    req.params.id,
    req.params.itemId,
    req.body
  );
  res.json({ success: true, data: itinerary });
});

export const deleteItinerary = asyncHandler(async (req, res) => {
  await itineraryService.deleteItinerary(req.user.id, req.params.id);
  res.status(204).send();
});

