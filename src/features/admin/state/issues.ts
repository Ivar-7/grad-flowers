import type { ZodError } from 'zod'

export interface Issue {
  path: string
  message: string
}

/** Turns validation errors into short, readable lines such as "Steps › #2 › title: Required". */
export function issuesFrom(error: ZodError): Issue[] {
  return error.issues.map((issue) => ({
    path: issue.path
      .map((part) => (typeof part === 'number' ? `#${part + 1}` : String(part)))
      .join(' › '),
    message: issue.message,
  }))
}
