# 21. The journal's emails go through Brevo

Date: 2026-12-21

## Status

Accepted. Supersedes the emails of [ADR 0005](0005-accounts-with-aspnet-core-identity.md) (Azure
Communication Services Email).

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

- **The emails go through Brevo's transactional API**, a French company whose data stays in the
  European Union, on its free plan (300 emails a day).
- **They are sent from `noreply@atlas-gourmand.fr`**, a sender with no mailbox, on the domain
  authenticated with Brevo: its verification and DKIM records, a DMARC policy, and Brevo added to
  the domain's SPF, merged with OVH's into one record, since a domain has one. The records live in
  the DNS zone (`infra/`), their values read from Brevo's domain page.
- **The API key is a Key Vault secret**, read by the API through its managed identity (ADR 0020); it
  never reaches the repository, a workflow or a log.
- **The messages are the API's own templates, in both languages**: the reader's language picks them,
  each sentence translated whole, plain text beside HTML, no image, no tracking pixel and no link
  tracking. Every link leads to `www.atlas-gourmand.fr` (the site's confirmation and new password
  pages), never to the API.
- **Sending stays behind an interface** (`IJournalMailer`): Brevo's sender in production, a local
  outbox the tests and the local stack read.

## Consequences

- A sender that will last, at no cost for the volume the journal needs, with its data in the EU.
- One more vendor and account, outside Azure, which the maintainer opens and authenticates; the
  privacy page names it among the processors.
- The free plan caps the day at 300 emails: the API's rate limits on the endpoints that send keep
  far below it, and a refused send is logged, never shown to the reader (whose answer is the same
  whatever happens, so that it says nothing of an account).
- The SPF record now names two senders; adding a third means merging again.

## Rejected alternatives

- **Azure Communication Services Email**: retiring, and closed to new customers.
- **SMTP from OVH's mailbox**: a password in the API's settings, the MX Plan's sending limits, and
  no API.
- **Another transactional service** (Mailjet, SendGrid, Amazon SES, Postmark): each would do the
  job; Brevo combines a European company, data kept in the EU and a free plan far above the
  journal's volume, which the maintainer chose.
