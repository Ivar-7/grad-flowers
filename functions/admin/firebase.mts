// Shared setup for the admin scripts. Loads the service account kept next to
// this file (git-ignored) and exposes the Admin SDK. Never prints credentials.
import { existsSync, readFileSync } from 'node:fs'
import { cert, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

const keyUrl = new URL('./service-account.json', import.meta.url)

if (!existsSync(keyUrl)) {
  console.error(
    'Missing functions/admin/service-account.json.\n' +
      'Firebase console > Project settings > Service accounts > Generate new private key,\n' +
      'then save the file at that path. It is git-ignored.',
  )
  process.exit(1)
}

const credentials = JSON.parse(readFileSync(keyUrl, 'utf8')) as {
  project_id: string
}

initializeApp({ credential: cert(credentials as never) })

export const projectId = credentials.project_id
export const auth = getAuth()
export const db = getFirestore()

/** Reads `--name value` pairs from the command line. */
export function readFlags(argv: string[]): Map<string, string> {
  const flags = new Map<string, string>()
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (!arg?.startsWith('--')) continue
    const next = argv[index + 1]
    const hasValue = next !== undefined && !next.startsWith('--')
    flags.set(arg.slice(2), hasValue ? next : 'true')
    if (hasValue) index += 1
  }
  return flags
}

/** Stops the script when the service account belongs to a different project than expected. */
export function requireProject(expected: string | undefined): void {
  if (expected && expected !== projectId) {
    console.error(
      `The service account is for "${projectId}" but you expected "${expected}". Nothing was changed.`,
    )
    process.exit(1)
  }
}
