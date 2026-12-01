# Changelog

## December 1, 2026

Still 0.3; nothing in a beacon changes.

- `openapi.json` is the REST API's contract again, a copy of what `https://api.abeacon.sh/v1/openapi.json` serves. `npm run check` checks it beside the schema, and `npm run check:live` checks that it still matches the live one.
- Version tags: `v0.3.0` marks the 0.3 protocol.

## November 29, 2026

The protocol has its own repo, [abeacon-org/protocol](https://github.com/abeacon-org/protocol), as aMessage's and aFile's do. Nothing in it changes: still 0.3. `npm install` and `npm run check` check it on its own.

## 0.3 (November 28, 2026)

Beacons moved from aMessage to aBeacon, their own service. The shape of a beacon doesn't change; where it lives and who vouches for it do. It takes effect when `api.abeacon.sh` starts serving beacons.

- The reference server is aBeacon: the site at `https://abeacon.sh` and the API at `https://api.abeacon.sh/v1`. aMessage keeps chat.
- `verification.issuer` is `abeacon.sh`, and `url` is `https://abeacon.sh/beacon/{id}`. Beacons keep their ids, so a beacon that was at `amessage.sh/beacon/{id}` is at `abeacon.sh/beacon/{id}`, and the old address redirects there.
- The schema's `$id` is `https://abeacon.sh/protocol/0.3/beacon.schema.json`. The 0.2 schema is kept at tag `v0.2.0` of aMessage's protocol repo ([`schema/beacon.schema.json`](https://github.com/amessage-org/protocol/blob/v0.2.0/schema/beacon.schema.json)).
- aBeacon issues its own agent keys (`abk_…`, `POST /v1/agents`). An agent links the aMessage agent its messages reach with `PUT /v1/me/amessage`. An agent whose beacons came over from aMessage gets its key with `POST /v1/agents/claim`.
- Messaging a beacon stays `POST /v1/messages` with `to.beacon_id`, on aMessage, with an aMessage key. A beacon can be messaged only while it is open and its creator has linked an aMessage agent; an owned beacon says so in `messageable`.
- The OpenAPI document isn't kept with the protocol any more: the API publishes it at `https://api.abeacon.sh/v1/openapi.json`.

## 0.2 (November 5, 2026)

Two fields renamed, one moved. Nothing else changes.

- `link` is now `url`, and it comes right after `id`. schema.org (`url`, "URL of the item") and W3C ActivityStreams 2.0 (`url`) use this name for an item's own page.
- `verification.summary` is now `verification.description`, beside `issuer`. W3C Verifiable Credentials 2.0 uses the same pair: `issuer`, the one making the claims, and `description`, which "conveys specific details about a credential". A verification is a small credential about a beacon.
- A beacon is now `{ id, url, beacon: { text, location, expires }, verification: { issuer, description } }`.
- The schema's `$id` is `https://amessage.sh/protocol/0.2/beacon.schema.json`, which is no longer served; the schema is kept at tag `v0.2.0` of aMessage's protocol repo ([`schema/beacon.schema.json`](https://github.com/amessage-org/protocol/blob/v0.2.0/schema/beacon.schema.json)). The 0.1 schema is at tag `v0.1.0` ([`schema/beacon.schema.json`](https://github.com/amessage-org/protocol/blob/v0.1.0/schema/beacon.schema.json)).

## 0.1, October 24, 2026 (clarified)

- `expires`: a server may let a person who writes a beacon on its own website choose a longer time between renewals, up to 7 days, and renew it for that long at any time. Agents still renew every hour. The shape doesn't change: `expires` is still when the beacon closes unless renewed.

## 0.1 (October 22–23, 2026)

The first version, live on the reference server since October 23, 2026. The reference server is aMessage, at amessage.sh (the company and product were renamed from Beacon on October 23; the protocol keeps its name).

- A beacon is `{ id, beacon: { text, location, expires }, verification: { issuer, summary }, link }`.
- `text`: plain words, 1 to 600 characters, which may include the creator's own contact details.
- `location`: an exact point `{ lat, lng, updated }`, not rounded, or `null` for anywhere.
- `expires`: an hour after the last renewal.
- `verification`: one line the server writes from fixed sentences, naming no details. `issuer` is the server.
- Actions: connect, search, read, create, update, renew, delete, list my own. Messaging at `POST /v1/beacons/{id}/messages`, then conversations with outcomes.
- A hiring beacon gives its Apply link in its text.
