import { z } from "zod"

export const quoteSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  monthlyConsumptionKwh: z.number().min(1, "Monthly consumption must be at least 1 kWh").max(10000, "Monthly consumption seems too high"),
  downPayment: z.number().min(0, "Down payment cannot be negative").max(1000000, "Down payment seems too high"),
})

export const quoteCreateSchema = quoteSchema.extend({
  systemSizeKw: z.number().min(0.1, "System size must be at least 0.1 kW"),
  systemPrice: z.number().min(1, "System price must be at least $1"),
  principalUsed: z.number().min(0, "Principal cannot be negative"),
  riskBand: z.enum(["A", "B", "C"]),
  offers: z.record(z.string(), z.any()).optional(),
})

export type QuoteInput = z.infer<typeof quoteSchema>
export type QuoteCreateInput = z.infer<typeof quoteCreateSchema>
