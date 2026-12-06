import type { Issue } from '../state/issues'

/** Lists what must be fixed before a save can go through. */
export function ValidationIssues({ issues }: { issues: Issue[] }) {
  if (issues.length === 0) return null
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-200"
    >
      <p className="font-semibold">Please fix these first:</p>
      <ul className="mt-2 list-inside list-disc space-y-1">
        {issues.map((issue, index) => (
          <li key={`${issue.path}-${index}`}>
            {issue.path ? (
              <span className="font-medium">{issue.path}: </span>
            ) : null}
            {issue.message}
          </li>
        ))}
      </ul>
    </div>
  )
}
