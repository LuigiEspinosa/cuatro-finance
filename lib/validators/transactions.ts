import { z } from "zod";
import { isBusinessDate } from "@/lib/core/dates";

// A magnitude: the type carries the direction.
const centavosFromString = z
  .string()
  .regex(/^\d+$/, "Must be a whole number of centavos without a sign")
  .transform((s) => BigInt(s));

// The account sets the currency, so the request names none (FR-20).
export const CreateTransactionSchema = z.object({
  amount_centavos: centavosFromString,
  description: z.string().min(1).max(500),
  type: z.enum(["DEBIT", "CREDIT"]),
  transaction_date: z.string().refine(isBusinessDate, "Must be a calendar date as yyyy-mm-dd"),
  notes: z.string().max(1000).optional(),
});
