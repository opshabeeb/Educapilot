import { z } from "zod";

export const createInventoryEntrySchema = z.object({
  variantId: z.string(),
  warehouseId: z.string(),
  type: z.enum([
    "INITIAL_STOCK",
    "PURCHASE",
    "SALE",
    "RETURN",
    "DAMAGED",
    "ADJUSTMENT",
  ]),
  operation: z.enum(["IN", "OUT"]),
  quantity: z.number().int().positive(),
  notes: z.string().optional(),
  referenceId: z.string().optional(),
  referenceModel: z.enum(["Order", "PurchaseOrder"]).optional(),
});
