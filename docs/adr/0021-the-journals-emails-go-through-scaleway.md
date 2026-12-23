# 21. The journal's emails go through Scaleway

Date: 2026-12-21

## Status

Accepted. Supersedes the emails of [ADR 0005](0005-accounts-with-aspnet-core-identity.md) (Azure
Communication Services Email).

Amended in place on 2026-12-23, before any email was sent to a reader, at the maintainer's request:

- the emails leave from a subdomain, `notifications.atlas-gourmand.fr`, instead of the apex;
- they go through Scaleway instead of Brevo, this record's first choice. Two test messages sent
  through Brevo's API came with a tracking pixel, and with the link of the HTML version rewritten
  through its own domain. Only its Enterprise plan turns that off, and the privacy page promises
  neither.

## Context

The accounts send a few emails: the link that confirms an address — at sign-up, and again when the
address changes —, a notice to an address someone tried to sign up with again, the link that chooses
a new password, and a notice to the old address when it changes. ADR 0005 sent them through Azure
Communication Services Email. Microsoft retires that service: no new customer since 23 October 2026,
retirement on 30 September 2028 (« Azure Communication Services retirement and breaking changes
guide », Microsoft Learn). A new account can't be opened on it.

The journal sends a handful of messages a day, in French or in English, from its own domain, whose
mailboxes stay at OVH (MX Plan, ADR 0006). Its readers are mostly in Europe, and their address is
personal data.

## Decision

- **The emails go through Scaleway's Transactional Email API**, a French company, from its Paris
  region. It delivers a message as it was written: no pixel, no link rewritten, no engagement
  measured. 300 emails a month are free, the next ones cost cents a thousand.
- **They are sent from `noreply@notifications.atlas-gourmand.fr`**, a sender with no mailbox, on a
  subdomain of their own, authenticated with Scaleway: its SPF, its DKIM key, a DMARC policy and an
  MX on Scaleway's black hole, all under that subdomain. The apex keeps OVH's mail alone: its SPF
  never names Scaleway. The records live in the DNS zone (`infra/`), the DKIM key read from
  Scaleway's domain page.
- **The key only sends emails** (an IAM application's, limited to that and to one project) and **is
  a Key Vault secret**, read by the API through its managed identity (ADR 0020); it
  never reaches the repository, a workflow or a log.
- **The messages are the API's own templates, in both languages**: the reader's language picks them,
  each sentence translated whole, plain text beside HTML, no image, no tracking pixel and no link
  tracking. Every link leads to `www.atlas-gourmand.fr` (the site's confirmation and new password
  pages), never to the API.
- **Sending stays behind an interface** (`IJournalMailer`): Scaleway's sender in production, a local
  outbox the tests and the local stack read.

## Consequences

- A sender whose messages keep the privacy page's promise, at next to no cost for the volume the
  journal needs, with its data in France.
- One more vendor and account, outside Azure, which the maintainer opens and authenticates; the
  privacy page names it among the processors.
- A new account's quota is a few hundred emails a month, raised on request: the API's rate limits
  on the endpoints that send hold each address and each client back, and a refused send is logged,
  never shown to the reader (whose answer is the same whatever happens, so that it says nothing of
  an account).
- Its API is versioned `v1alpha1`: a change there touches one class.
- The mailboxes at OVH and the journal's emails have reputations and records of their own: a trouble
  with one hardly reaches the other, and another kind of email would take another subdomain.
- A new subdomain starts without a reputation, and the journal's volume builds it slowly: where the
  first messages land is checked before the accounts open.

## Rejected alternatives

- **Sending from the apex** (`noreply@atlas-gourmand.fr`, this record's first choice): a shorter
  address, but the sender in the SPF of OVH's mailboxes, and one reputation for both.
- **Azure Communication Services Email**: retiring, and closed to new customers.
- **SMTP from OVH's mailbox**: a password in the API's settings, the MX Plan's sending limits, and
  no API.
- **Brevo**: 300 free emails a day and a French company too, but the pixel and the rewritten links
  above. Sending the text alone keeps the link as written, not the pixel out.
- **Mailjet**: tracking can be turned off message by message, but its free plan likely signs each
  message with its logo.
- **Another transactional service** (SendGrid, Amazon SES, Postmark): each would do the job; the
  maintainer chose a European company with its data in the EU.
