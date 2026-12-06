// Writes the starter flowers, wraps/extras and bouquet designs to Firestore.
//
//   node admin/seed-catalog.mts          adds only what is missing
//   node admin/seed-catalog.mts --force  overwrites items that already exist
//   add --project <id> to refuse to run against any other project
//
// The data lives in seed-data.mts, which the admin area's "Load starter items"
// button reads too.
import { db, projectId, readFlags, requireProject } from './firebase.mts'
import {
  SEED_BOUQUET_OPTIONS,
  SEED_DESIGNS,
  SEED_FLOWER_TYPES,
} from './seed-data.mts'

const flags = readFlags(process.argv.slice(2))
const force = flags.has('force')
requireProject(flags.get('project'))

async function seed(
  collection: string,
  items: readonly ({ id: string } & Record<string, unknown>)[],
) {
  let added = 0
  let skipped = 0
  for (const { id, ...data } of items) {
    const reference = db.collection(collection).doc(id)
    if (!force && (await reference.get()).exists) {
      skipped += 1
      continue
    }
    await reference.set(data)
    added += 1
  }
  console.log(
    `${collection.padEnd(15)} ${added} written, ${skipped} left as they were`,
  )
}

console.log(`Seeding ${projectId}${force ? ' (overwriting)' : ''}`)
await seed('flowerTypes', SEED_FLOWER_TYPES)
await seed('bouquetOptions', SEED_BOUQUET_OPTIONS)
await seed('designs', SEED_DESIGNS)
console.log('Done.')
