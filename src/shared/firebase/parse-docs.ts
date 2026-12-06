import type { z } from 'zod'
import { logError } from '../errors/error-logger'
import { normalizeError } from '../errors/error-normalizer'

/**
 * Validates Firestore documents at the boundary. A malformed document is
 * logged and skipped so one bad record cannot blank a whole page.
 */
export function parseDocs<S extends z.ZodType>(
  schema: S,
  documents: readonly { id: string; data(): unknown }[],
  context: { feature: string; action: string },
): z.infer<S>[] {
  return documents.flatMap((document) => {
    const result = schema.safeParse({
      ...(document.data() as object),
      id: document.id,
    })
    if (result.success) return [result.data as z.infer<S>]
    logError(normalizeError(result.error), {
      ...context,
      metadata: { id: document.id },
    })
    return []
  })
}
