# Redact

Personal digital-footprint scanner. Given a person's identity (name, email), Redact
scans multiple sources for where their data is exposed — data breaches and
people-search brokers — records each exposure, and (roadmap) drives opt-out removals
and keeps them removed.

## Architecture (onion)

```
domain/          entities (model) + repository ports + tokens
application/     use-cases (IdentityService, BrokerService, FindingsService, …)
infrastructure/  TypeORM adapters implementing the ports + InfrastructureModule
modules/         presentation & feature modules (identities, brokers, scanning,
                 broker-mock, health)
```

Dependencies point inward. Feature modules and controllers depend on the application
layer; the application layer depends on domain ports; infrastructure implements those
ports and is wired in the composition root (`InfrastructureModule` / `app.module`).

## Scan sources (adapters)

Each source is a `BrokerAdapter` (`scan(identity, broker)`), selected per broker key:

| Broker key | Adapter | Search key | Data |
|---|---|---|---|
| `mock-people-search` | `HttpBrokerAdapter` | name | local demo fixture (`/broker-mock`) |
| `xposedornot` | `XposedOrNotAdapter` | email | real breaches (free API) |
| `leakcheck` | `LeakCheckAdapter` | email | real breaches (free API) |

Endpoints are configured via env (`XPOSEDORNOT_URL`, `LEAKCHECK_URL`); the mock broker
uses `SELF_BASE_URL`. Adding a source = one adapter + one `case` in the processor +
one seed entry.

## Getting started

Requirements: Node 20+, Docker.

```bash
cp .env.example .env        # fill in values
docker compose up -d        # PostgreSQL + Redis
npm install
npm run start:dev
```

TypeORM creates the schema on boot (`synchronize` in development). Two brokers are
seeded automatically on startup.

## Environment

| Var | Purpose |
|---|---|
| `PORT` | HTTP port |
| `NODE_ENV` | `development` enables TypeORM `synchronize` |
| `DB_*` | PostgreSQL connection |
| `REDIS_*` | Redis connection (BullMQ) |
| `ROLE` | unset = all-in-one · `api` = HTTP only · `worker` = processors only |
| `SELF_BASE_URL` | base URL for the seeded mock broker |
| `XPOSEDORNOT_URL`, `LEAKCHECK_URL` | breach-source endpoints |

## API

| Method | Route | Description |
|---|---|---|
| `POST` | `/identities` | create an identity → auto-enqueues a scan across all brokers |
| `GET` | `/identities/:id` | get identity |
| `GET` | `/identities/:id/findings` | exposures found for the identity |
| `GET` | `/brokers` | seeded broker registry |
| `GET` | `/health` | liveness (DB check) |
| `GET` | `/broker-mock/search?q=` · `POST /broker-mock/opt-out` | local demo broker |

## How a scan works

```
POST /identities → ScanProducer enqueues a "scan" job per broker (Redis/BullMQ)
  → ScanProcessor picks the adapter for the broker key
  → adapter.scan(identity, broker) → found profiles
  → upsert findings (EXPOSED; REMOVED→REAPPEARED if seen again)
  → verify: REMOVING findings no longer seen → REMOVED
```

A daily scheduler (`ScanScheduler`) re-scans every identity.

## Scripts

```bash
npm run start:dev     # watch mode (all-in-one)
npm run start:api     # HTTP + producers only (ROLE=api)
npm run start:worker  # processors + scheduler only (ROLE=worker)
npm run build
npm test              # unit tests
```

## Roadmap

- **Removal (M5):** `POST /findings/:id/remove` + `removal` queue + opt-out submission
  (only for `automatable` brokers; breach exposures are not opt-out-able).
- Dedupe findings across breach sources (Wattpad from two sources → one finding, two references).
- More sources: account-presence (holehe), GitHub, Gravatar, phone/username-keyed breach APIs.
