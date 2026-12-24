# Backend

The site's backend runs inside this Next.js project. Everything server-side lives in `server/`.
The only server code in `app/api/v1/` is one-line route files that hand each request to a controller.

## Layers

```
app/api/v1/**/route.ts      HTTP entry points. One line each: export const POST = orderController.place
        │
server/modules/<module>/    One folder per business area (accounts, orders, reservations, enquiries,
        │                   payments, notifications, menu, staff, staff-activity, tables, catalog, health), each split into:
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
        │                   MongoDB rate limiter, Paystack gateway, Resend email, scrypt passwords,
        │                   GridFS photo store, sharp image resizing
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

Email confirmation (`email-verification.service.ts`): sign-up emails a link to
`/account/verify-email#token=…`. The page sends the token with a POST, so link checkers in mail
apps can't use it up, and it works in any browser, signed in or not. Links are single-use and last
24 hours; one account can ask for 5 an hour and one inbox receives at most 3 per 15 minutes.
Unconfirmed customers can still order. They just aren't sent offers or newsletters; check
`canReceiveMarketing` before sending any. A new email address is held as `pendingEmail` until its
link is opened, and the old address is then told about the change. A password reset also confirms
the address and calls off any pending change. Without an email service, there is nothing to
confirm: email changes apply at once.

## Staff alerts

Order, reservation and enquiry services publish events (`server/events`) when something new
happens: an order placed, an order paid, a booking request, a message. `modules/staff-activity`
listens, writes a short line for each to the `staff_activity` collection (kept 7 days), and serves
them at `GET /api/v1/staff/activity?after=<cursor>`. Events fire only for real changes: a
double-tapped order or a payment confirmed by both the webhook and the return page alerts once.
The staff pages check every 10 seconds and show an alert, play a sound, count new items in the menu
and refresh the open list. To alert in other ways later (SMS, push), add another listener in
`container.ts`; the services don't change.

## Menu

`modules/menu` holds the live menu in MongoDB (`menu_categories`, `menu_dishes`). A new database
starts with the menu in `lib/data/menu.ts`, loaded once. Staff edit it at `/staff/menu`:

- Anyone signed in to the staff area can mark a dish sold out, for the rest of today (until midnight,
  Lagos time) or until someone turns it back on.
- Everything else (dishes, prices, sizes, photos, categories, order) needs the manager password
  (`MANAGER_PASSWORD`), which unlocks editing for 4 hours in that browser. Requests are checked on
  the server: the kitchen password gets 403 on every editing route.
- Every change is logged in `menu_changes` (kept 90 days) and shown under "Recent changes".

Orders are priced from the live menu at the moment they're placed and refuse sold-out, hidden or
removed dishes. Dish ids never change when a dish is renamed, so carts and shared links keep working.
Customers see changes within 5 seconds; their carts are brought up to date with the menu (new
prices, sold-out dishes) on the cart and checkout pages.

Photos are resized with sharp (at most 1200 px, WebP, all metadata including GPS removed) and
kept in GridFS (`dish_photos`). Each upload gets a new address, so photos are cached for a year.
Replacing or removing a photo deletes the old file.
