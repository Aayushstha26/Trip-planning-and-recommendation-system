import { Router } from "express";
import { authenticate } from "../../common/middleware/auth.middleware.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import {
  recommendationParamsSchema,
  recommendationQuerySchema,
} from "../../module/recommendation/recommendation.validation.js";
import { getRecommendations } from "../../module/recommendation/recommendation.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/:id",
  validate(recommendationParamsSchema, "params"),
  validate(recommendationQuerySchema, "query"),
  getRecommendations
);

export default router;
