// Creates (or promotes) the site's admin account and prints its credentials once.
//
//   node admin/seed-admin.mts
//   node admin/seed-admin.mts --email you@example.com --password "a long password"
//   node admin/seed-admin.mts --email you@example.com --reset-password
//   node admin/seed-admin.mts --project my-project-id   (refuse to run against another project)
//
// Without --password a strong random one is generated. An existing account
// keeps its password unless you pass --reset-password.
import { randomBytes } from 'node:crypto'
import { auth, db, projectId, readFlags, requireProject } from './firebase.mts'

const DEFAULT_EMAIL = 'admin@azuri-flowers.test'
const DISPLAY_NAME = 'Site admin'

const flags = readFlags(process.argv.slice(2))
const email = (flags.get('email') ?? DEFAULT_EMAIL).trim().toLowerCase()
const requestedPassword = flags.get('password')
const shouldReset = flags.has('reset-password')
requireProject(flags.get('project'))

if (requestedPassword && requestedPassword.length < 12) {
  console.error('Use a password of at least 12 characters.')
  process.exit(1)
}

function generatePassword(): string {
  return randomBytes(18).toString('base64url')
}

async function findUser(address: string) {
  try {
    return await auth.getUserByEmail(address)
  } catch (error) {
    if ((error as { code?: string }).code === 'auth/user-not-found') return null
    throw error
  }
}

const existing = await findUser(email)
let password: string | null = null
let uid: string

if (existing) {
  uid = existing.uid
  if (shouldReset || requestedPassword) {
    password = requestedPassword ?? generatePassword()
    await auth.updateUser(uid, { password })
  }
} else {
  password = requestedPassword ?? generatePassword()
  const created = await auth.createUser({
    email,
    password,
    displayName: DISPLAY_NAME,
    emailVerified: true,
  })
  uid = created.uid
}

const now = new Date().toISOString()
const profile = await db.collection('users').doc(uid).get()
await db
  .collection('users')
  .doc(uid)
  .set(
    {
      uid,
      email,
      displayName: existing?.displayName ?? DISPLAY_NAME,
      photoURL: existing?.photoURL ?? null,
      role: 'admin',
      createdAt: profile.exists ? (profile.data()?.createdAt ?? now) : now,
      updatedAt: now,
    },
    { merge: true },
  )

console.log(`\nProject:  ${projectId}`)
console.log(`Admin:    ${email}  (uid ${uid})`)
if (password) {
  console.log(`Password: ${password}`)
  console.log(
    '\nSave this password now. It is not stored anywhere and is not shown again.',
  )
} else {
  console.log(
    'Password: unchanged (the account already existed). Add --reset-password to set a new one.',
  )
}
console.log('Sign in at /auth, then open /admin.\n')
