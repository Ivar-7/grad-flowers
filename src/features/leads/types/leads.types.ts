import type { z } from 'zod'
import type {
  CreateLeadSchema,
  LeadStatusSchema,
  LeadTypeSchema,
} from './leads.schema'

export type LeadType = z.infer<typeof LeadTypeSchema>

export type LeadStatus = z.infer<typeof LeadStatusSchema>

export type CreateLeadInput = z.infer<typeof CreateLeadSchema>

export interface LeadDoc {
  id: string
  type: LeadType
  name: string
  phone: string
  locationOrCampus: string
  details: string
  preferredDateOrSchedule?: string
  referrer: string | null
  status: LeadStatus
  createdAt: string
}
