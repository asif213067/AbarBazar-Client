import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[a-z]/, "Password must include at least one lowercase letter");

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name must be at most 100 characters"),
    email: z.email("Please enter a valid email address"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    intent: z.enum(["buyer", "seller"]),
    businessName: z.string().trim().max(100).optional(),
    nidOrDocument: z.string().trim().max(500).optional(),
    businessDescription: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }

    if (data.intent === "seller") {
      if (!data.businessName || data.businessName.length < 2) {
        ctx.addIssue({
          code: "custom",
          message: "Business name must be at least 2 characters",
          path: ["businessName"],
        });
      }
      if (!data.nidOrDocument || data.nidOrDocument.length < 3) {
        ctx.addIssue({
          code: "custom",
          message: "NID or supporting document reference is required",
          path: ["nidOrDocument"],
        });
      }
      if (!data.businessDescription || data.businessDescription.length < 10) {
        ctx.addIssue({
          code: "custom",
          message: "Please describe what you plan to sell (min 10 chars)",
          path: ["businessDescription"],
        });
      }
    }
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
