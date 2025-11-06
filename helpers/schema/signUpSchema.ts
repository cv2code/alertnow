import { z } from 'zod'

// Step 1: Name validation
export const step1Schema = z.object({
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .regex(/^[A-Za-z\s'-]+$/, 'Invalid last name'),
  firstName: z
    .string()
    .min(1, 'First name is required')
    .regex(/^[A-Za-z\s'-]+$/, 'Invalid first name'),
  username: z
    .string()
    .min(1, 'Username is required')
})

// Step 2: Phone validation
export const step2Schema = z.object({
  phone: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^9\d{9}$/, 'Phone number must start with 9 and contain 10 digits'),
})

// Step 3: Password validation
export const step3Schema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string()
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  }
)

export const signupSchema = z.object({
  username: z
    .string()
    .min(1, 'Username is required'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .regex(/^[A-Za-z\s'-]+$/, 'Invalid last name'),
  firstName: z
    .string()
    .min(1, 'First name is required')
    .regex(/^[A-Za-z\s'-]+$/, 'Invalid first name'),
  phone: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^9\d{9}$/, 'Phone number must start with 9 and contain 10 digits')
    .or(z.literal('')), // Allows empty string
  role: z
    .enum(["user", "admin"]).default("user"),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  deviceToken: z.string()
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  }
)

export type SignupFormData = z.infer<typeof signupSchema>