import type { z } from 'zod'
import type { DesignSchema } from './design.schema'

export type BouquetDesign = z.infer<typeof DesignSchema>
