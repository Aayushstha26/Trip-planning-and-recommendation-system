import { z } from "zod";

const uuid = z.string().uuid("Invalid ID");

export const castVoteSchema = z.object({
  destinationId: uuid,
});

export const groupIdParamSchema = z.object({
  id: uuid,
});
