import { z } from "zod";

export const betaStatusValues = ["none", "selected", "invited", "confirmed", "declined"] as const;

export const adminUpdateSchema = z.object({
  betaInvitationStatus: z.enum(betaStatusValues).optional(),
  adminNotes: z.string().max(2000).optional(),
});

export type AdminUpdateInput = z.infer<typeof adminUpdateSchema>;
