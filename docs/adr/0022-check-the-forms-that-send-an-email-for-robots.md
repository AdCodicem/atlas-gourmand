# 22. Check the forms that send an email for robots

Date: 2026-12-23

## Status

Accepted. Extends [ADR 0010](0010-a-content-security-policy-per-page.md) (the policy of three pages)
and [ADR 0019](0019-the-api-holds-the-session.md) (a header the site sends).

## Context

Three forms, open to anyone, make the API send an email: the sign-up, the confirmation link sent
again, the forgotten password. A robot that fills them in floods the mailboxes of people who asked
for nothing, spends the month's emails (300 free, ADR 0021), damages the reputation of a sending
domain that is only starting to earn one, and piles up accounts never confirmed. The rate limits
hold back one client address and one email address; a robot spread over many of both goes through
them.

The site promises that it calls no third party to display itself, and its pages' policy lets no
script in but its own.

## Decision

- **Cloudflare Turnstile checks those three forms**, and them alone. Signing in sends an email only
  to who gives the right password of an unconfirmed account, and keeps its lockout.
- **It is asked for when the reader sends the form, never before**: until then, nothing on the page
  reaches Cloudflare. It decides in the background, and shows its box only when it has a doubt
  (« managed » mode, `appearance: "interaction-only"`).
- **The page gets a proof for each call**, sent to the API in the `X-Turnstile` header. The API asks
  Cloudflare about it before it looks at the form, so a refusal (`robot`) says nothing of the
  address.
- **A proof holds for one form of one site**: the widget is told which form asks (`action`), and the
  API refuses a proof given for another, or on another host than the site's — the widget also runs
  on `localhost`.
- **When the check itself fails, the form is refused**, as Cloudflare advises: Cloudflare out of reach
  or a key it refuses is logged as an error, and the reader is asked to try later. Letting the form
  through would help few of them, since the page gets its proof from the same host.
- **The policy opens on those pages only**: `script-src` and `frame-src` name
  `https://challenges.cloudflare.com` there and nowhere else. A policy belongs to the document, so a
  link to one of those pages opens it as a new document rather than by a client navigation.
- **Two keys**: the site key, public, in the site's build (`VITE_TURNSTILE_SITE_KEY`); the secret key
  in Key Vault, which production refuses to start without. Without them — a preview, the local stack,
  the tests — no form is checked, nor by a site without an API.
- **The privacy page names Cloudflare** and what it reads: the address of the connection and
  technical details of the browser, never what the form says.

## Consequences

- Free, without a limit on the checks: the free plan covers twenty widgets of ten hostnames each. Its
  price is Cloudflare's logo on the box, when it shows.
- One more vendor and account, an American company. It handles those details on the site's behalf to
  tell a person from a robot, and on its own to improve that detection (its Turnstile Privacy
  Addendum).
- Its script can't be pinned by a hash: Cloudflare changes it at will. On three pages, among them the
  sign-up where a password is typed, the site trusts what that origin serves.
- While Cloudflare's check is down, no one signs up with an address nor gets a new password; signing in
  is untouched.
- A reader whose browser blocks Cloudflare can't sign up with an address there; Google's sign-in,
  which sends no email, still works.
- The tests can't use the real widget, which takes a driven browser for the robot it is:
  `pnpm test:site` answers in its place. The maintainer tries it in production once.

## Rejected alternatives

- **The form let through when the check fails**: no reader kept out by an outage of the API's calls
  alone, but a wrong key would open the forms to robots without a visible sign.
- **A trap field** a person never sees: stops the simplest robots alone.
- **A computation in the browser** (proof of work, hosted here): no third party, but it slows every
  reader's device to slow robots that have more of it.
- **A cap on the emails of a day**: protects the quota by closing the sign-up to everyone once a robot
  has spent it.
- **reCAPTCHA, hCaptcha**: the first feeds Google's profile of the reader, the second shows puzzles
  far more often.
- **The policy opened on every page**: simpler, no new document to load, but it trusts one more origin
  where nothing needs it.
