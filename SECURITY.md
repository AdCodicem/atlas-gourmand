# Security policy

## Supported versions

Only what runs from `main` is supported: the site and its backend are deployed
from it, and no older line receives fixes.

## Reporting a vulnerability

Please **do not** open an issue for a vulnerability.

Report it privately through GitHub's
[private vulnerability reporting](https://github.com/AdCodicem/atlas-gourmand/security/advisories/new),
and say what you found, how to reproduce it and what it exposes.

## Coordinated disclosure

1. **Within 14 days**: a first answer, confirming the report or explaining why
   it is not a vulnerability.
2. **Within 90 days of the report**: a fix, developed privately, deployed, and
   the reporter credited unless they prefer otherwise.
3. If a fix needs longer, a new date is agreed with the reporter. If the
   vulnerability is already public or actively exploited, a fix or a
   mitigation is deployed as soon as it exists.

## Vulnerability management policy

**Dependencies.** Dependabot alerts are on; Renovate opens their fixes at once.
They are fixed within 7 days for critical, 30 days for high, 90 days for
moderate and low. pnpm refuses a package that lost the trust evidence its
earlier versions had (`trustPolicy: no-downgrade`), and NuGet's audit fails the
.NET build on a vulnerable package.

**Code.** CodeQL runs on every pull request, on `main` and weekly, and its
`CodeQL` check is required by the rulesets on `main`: a new alert of error
severity, or of critical or high security severity, blocks the change. An
alert is dismissed only with a written reason, in the Security tab. Dependency
review refuses a pull request that adds a dependency with a known
vulnerability of moderate severity or higher.
