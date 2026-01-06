import { z } from "zod";

export const createProductSchema = z.object({
    name: z.string().min(2),
    slug: z.string().min(2),
    category: z.string(),
    brand: z.string().optional(),
    description: z.string().optional(),
    images: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
});
