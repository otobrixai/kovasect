import { z } from 'zod'

// Task validation schemas
export const taskCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
  status: z.enum(['todo', 'in_progress', 'done']).default('todo')
})

export const taskUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional()
})

// Organization validation schemas
export const orgCreateSchema = z.object({
  name: z.string().min(1, 'Organization name is required').max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
})

// Auth validation schemas
export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Organization name is required').max(100)
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

// Zod-inferred validation types (prefixed to avoid SSOT conflicts)
export type ZodTaskCreateInput = z.infer<typeof taskCreateSchema>
export type ZodTaskUpdateInput = z.infer<typeof taskUpdateSchema>
export type ZodOrgCreateInput = z.infer<typeof orgCreateSchema>
export type ZodSignupInput = z.infer<typeof signupSchema>
export type ZodLoginInput = z.infer<typeof loginSchema>
