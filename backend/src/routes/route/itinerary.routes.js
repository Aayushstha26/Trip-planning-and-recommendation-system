import { Router } from "express";
import { authenticate } from "../../common/middleware/auth.middleware.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import {
  groupIdParamSchema,
  itemParamsSchema,
  generateItinerarySchema,
  updateItineraryItemSchema,
} from "../../module/itinerary/itinerary.validation.js";
import * as itineraryController from "../../module/itinerary/itinerary.controller.js";

const router = Router({ mergeParams: true });

router.use(authenticate);

router.post(
  "/generate",
  validate(groupIdParamSchema, "params"),
  validate(generateItinerarySchema, "body"),
  itineraryController.generateItinerary
);

router.get(
  "/",
  validate(groupIdParamSchema, "params"),
  itineraryController.getItinerary
);

router.patch(
  "/items/:itemId",
  validate(itemParamsSchema, "params"),
  validate(updateItineraryItemSchema, "body"),
  itineraryController.updateItineraryItem
);

router.delete(
  "/",
  validate(groupIdParamSchema, "params"),
  itineraryController.deleteItinerary
);

export default router;

