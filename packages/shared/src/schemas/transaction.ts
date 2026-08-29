import { z } from "zod";
import { PAYMENT_METHODS } from "../types/transaction";

export const recordTransactionSchema = z.object({
  campaignId: z.string().trim().min(1, "Select a campaign"),
  commitmentId: z.string().trim().optional().or(z.literal("")),
  contributorId: z.string().trim().min(1, "Select a contributor"),
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().trim().length(3, "Use a 3-letter currency code").toUpperCase(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  transactionDate: z.string().trim().min(1, "Transaction date is required"),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  confirmImmediately: z.boolean(),
});
export type RecordTransactionInput = z.infer<typeof recordTransactionSchema>;

export const rejectTransactionSchema = z.object({
  rejectionReason: z.string().trim().min(1, "A rejection reason is required").max(500),
});
export type RejectTransactionInput = z.infer<typeof rejectTransactionSchema>;

export const createAdjustmentSchema = z.object({
  referenceTransactionId: z.string().trim().min(1, "Select the transaction to correct"),
  transactionType: z.enum(["reversal", "adjustment"]),
  amount: z.number().refine((value) => value !== 0, "Amount cannot be zero"),
  notes: z.string().trim().min(1, "Explain the reason for this correction").max(1000),
});
export type CreateAdjustmentInput = z.infer<typeof createAdjustmentSchema>;
