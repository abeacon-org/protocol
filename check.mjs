// Checks the protocol by hand: `node protocol/check.mjs` from the repo root, after `pnpm install`.
// Every example (and the one in the README) is a valid beacon by the schema, with aBeacon's url
// and issuer, and the schema still refuses beacons that break it. It borrows the ajv the API
// already depends on, so the protocol adds no dependency of its own.

import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const ID = 'https://abeacon.sh/protocol/0.3/beacon.schema.json'
const ISSUER = 'abeacon.sh'
const PAGE = 'https://abeacon.sh/beacon/'

const require = createRequire(new URL('../api/package.json', import.meta.url))
const load = (name) => {
  try {
    return require(name)
  } catch {
    console.log(`FAIL ${name} is not installed in api/. Run pnpm install at the repo root first.`)
    process.exit(1)
  }
}
const Ajv2020 = load('ajv/dist/2020.js')
const addFormats = load('ajv-formats')

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const schema = JSON.parse(read('./schema/beacon.schema.json'))
const ajv = new Ajv2020({ allErrors: true })
ajv.addKeyword('example')
addFormats(ajv)
const valid = ajv.compile(schema)

let failed = 0
const fail = (what, detail) => {
  failed++
  console.log(`FAIL ${what}: ${detail}`)
}

if (schema.$id !== ID) fail('schema', `$id is ${schema.$id}, not ${ID}`)

/** A beacon as aBeacon answers it: valid, 600 characters at most, on aBeacon's page. */
const check = (what, beacon) => {
  if (!valid(beacon)) return fail(what, ajv.errorsText(valid.errors))
  if ([...beacon.beacon.text].length > 600) return fail(what, 'text is over 600 characters')
  if (beacon.url !== `${PAGE}${beacon.id}`) return fail(what, `url is not ${PAGE}${beacon.id}`)
  if (beacon.verification.issuer !== ISSUER) return fail(what, `issuer is not ${ISSUER}`)
  console.log(`ok   ${what}`)
}

const examples = readdirSync(new URL('./examples/', import.meta.url)).filter((f) =>
  f.endsWith('.json'),
)
for (const file of examples) check(file, JSON.parse(read(`./examples/${file}`)))

const shown = read('./README.md').match(/```json\n([\s\S]*?)\n```/)
if (!shown) fail('README.md', 'no beacon in a json block')
else check('README.md', JSON.parse(shown[1]))

// The schema must refuse each of these, or it checks nothing.
const good = JSON.parse(read('./examples/person-with-contacts.json'))
const broken = {
  'no verification': ({ verification, ...rest }) => rest,
  'a field in the creator’s part': (b) => ({ ...b, beacon: { ...b.beacon, category: 'pets' } }),
  'empty text': (b) => ({ ...b, beacon: { ...b.beacon, text: '' } }),
  'a point without when it was sent': (b) => ({
    ...b,
    beacon: { ...b.beacon, location: { lat: 30.3, lng: -97.7 } },
  }),
  'a latitude past 90': (b) => ({
    ...b,
    beacon: { ...b.beacon, location: { ...b.beacon.location, lat: 91 } },
  }),
  'an id that is not a UUID': (b) => ({ ...b, id: 'beacon-1' }),
  'an expiry that is not a time': (b) => ({ ...b, beacon: { ...b.beacon, expires: 'in an hour' } }),
  'no issuer': (b) => ({ ...b, verification: { description: b.verification.description } }),
}
const accepted = Object.entries(broken).filter(([, breakIt]) =>
  valid(breakIt(structuredClone(good))),
)
for (const [what] of accepted) fail('schema', `accepts ${what}`)
if (!accepted.length)
  console.log(`ok   schema refuses ${Object.keys(broken).length} broken beacons`)

if (failed) {
  console.log(`${failed} failed`)
  process.exit(1)
}
