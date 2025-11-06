import { z } from 'zod'

export const changePasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  }
)

export type ChangePasswordData = z.infer<typeof changePasswordSchema>