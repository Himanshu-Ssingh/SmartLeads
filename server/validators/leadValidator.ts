import { z } from 'zod';

export const createLeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  status: z.enum(['new', 'contacted', 'qualified', 'lost']).default('new'),
  source: z.enum(['website', 'instagram', 'referral']),
  value: z.number().nonnegative().optional().default(0),
  score: z.number().min(0).max(100).optional().default(0),
  company: z.string().optional(),
  notes: z.string().optional(),
});

export const updateLeadSchema = createLeadSchema.partial();
