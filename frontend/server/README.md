# Backend

The site's backend runs inside this Next.js project. Everything server-side lives in `server/`.
The only server code in `app/api/v1/` is one-line route files that hand each request to a controller.

## Layers

```
app/api/v1/**/route.ts      HTTP entry points. One line each: export const POST = orderController.place
        │
server/modules/<module>/    One folder per business area (accounts, orders, reservations, enquiries,
        │                   payments, notifications, staff, staff-activity, tables, catalog, health), each split into:
        │   *.controller.ts     reads the request, calls the service, shapes the response
        │   *.schemas.ts        zod schemas for request bodies (input validation)
        │   *.service.ts        business rules; knows nothing about HTTP or MongoDB
        │   *.repository.ts     storage interface the service depends on
        │   mongo-*.repository.ts   the MongoDB implementation of that interface
        │   *.entity.ts         the module's types
        │   *.presenter.ts      entity → the JSON shape the pages use
        │
server/http/                route() pipeline (rate limit → access check → handler → error mapping),
        │                   request parsing, responses, the table of rate limits
server/infrastructure/      MongoDB connection and base repository, HMAC signing,
        │                   MongoDB rate limiter, Paystack gateway, Resend email, scrypt passwords
server/events/              event bus: services announce what happened (order placed, paid, ...)
        │                   and listeners react, without the services knowing who listens
server/core/                errors, ids, crypto helpers, shared validation rules
server/config/env.ts        the only place that reads process.env
server/container.ts         composition root: builds every service with its dependencies
```

Dependencies point down only. A service gets its repository and other collaborators through its
constructor, typed as interfaces (`OrderRepository`, `MenuCatalog`, `PaymentGateway`, `RateLimiter`,
`Signer`). `container.ts` is the one place that picks the concrete classes. Replacing MongoDB,
Paystack or the menu source means writing a new class for the interface and changing that file.

## Adding an endpoint

1. Add or extend the schema in `<module>.schemas.ts`.
2. Put the rule in the service, and add any storage method to the repository interface and its MongoDB class.
3. Add a controller method wrapped in `route({ access, rateLimit })`.
4. Add `app/api/v1/<path>/route.ts` exporting it, and the address to `lib/api/endpoints.ts` for the pages.

## Errors

Throw the classes in `core/errors.ts` (`ValidationError`, `NotFoundError`, ...). Their messages
go to customers as `{ error, code }` with the matching status. Anything else is logged, and the
customer is asked to call the restaurant (503).

## Database

MongoDB, through the official driver. Each repository declares its collection and indexes, which
are created on first use. Ids are the public order and booking numbers (`KYS-…`, `RSV-…`), stored as `_id`.
Without `MONGODB_URI`, `npm run dev` starts a private MongoDB with its data in `.data/mongodb`.
Production refuses to start one and requires `MONGODB_URI`.

## Customer accounts

`modules/accounts`: email and password, hashed with scrypt. A session is a random token in an
httpOnly cookie; MongoDB keeps only its SHA-256 hash, so a leaked database can't be used to sign in.
Sessions last 30 days and are extended while in use; changing or resetting the password signs out
every other device. Reset links are single-use, expire in an hour, and carry the token after `#`
so it never reaches server logs. Sign-in is rate-limited per address and per account.

## Staff alerts

Order, reservation and enquiry services publish events (`server/events`) when something new
happens: an order placed, an order paid, a booking request, a message. `modules/staff-activity`
listens, writes a short line for each to the `staff_activity` collection (kept 7 days), and serves
them at `GET /api/v1/staff/activity?after=<cursor>`. Events fire only for real changes: a
double-tapped order or a payment confirmed by both the webhook and the return page alerts once.
The staff pages check every 10 seconds and show an alert, play a sound, count new items in the menu
and refresh the open list. To alert in other ways later (SMS, push), add another listener in
`container.ts`; the services don't change.
