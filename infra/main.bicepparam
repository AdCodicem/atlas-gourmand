using 'main.bicep'

param domain = 'atlas-gourmand.fr'
// West Europe takes no new Static Web Apps (RequestDisallowedByAzure, December 2026). On
// the Free plan the region only holds the resource: the content is served worldwide.
param staticWebAppLocation = 'eastus2'
param staticWebAppSku = 'Free'

// OVH delegates atlas-gourmand.fr to the zone's name servers (2026-12-12).
param bindCustomDomain = true

// Mail stays at OVH (MX Plan): its records, read from the OVH zone on 2026-12-11.
// The OVH zone's `1|www…` TXT record (its old web redirection) is not kept.
param mxRecords = [
  {
    name: '@'
    ttl: 3600
    mxRecords: [
      { preference: 1, exchange: 'mx1.mail.ovh.net' }
      { preference: 5, exchange: 'mx2.mail.ovh.net' }
      { preference: 100, exchange: 'mx3.mail.ovh.net' }
    ]
  }
]
// The apex's SPF is written by main.bicep from these hosts.
param spfIncludes = ['mx.ovh.com']
param txtRecords = []
// The journal's emails leave from notifications.atlas-gourmand.fr (ADR 0021): Brevo's DKIM records
// and its verification code, read from its domain page (#168).
param cnameRecords = [
  {
    name: 'brevo1._domainkey.notifications'
    ttl: 3600
    cnameRecord: { cname: 'b1.notifications-atlas-gourmand-fr.dkim.brevo.com' }
  }
  {
    name: 'brevo2._domainkey.notifications'
    ttl: 3600
    cnameRecord: { cname: 'b2.notifications-atlas-gourmand-fr.dkim.brevo.com' }
  }
]
param mailSubdomain = 'notifications'
param brevoCode = '3257f2332a80b17f8720fc8709ddeb33'
// Receivers set apart what fails both SPF and DKIM for the subdomain (Brevo's mail passes DKIM),
// stricter than the p=none Brevo suggests; their aggregate reports go to Brevo, which asks for them.
param dmarcPolicy = 'v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:rua@dmarc.brevo.com'

// The API (ADR 0020). France Central, in the EU, offers Container Apps and the free database.
param apiLocation = 'francecentral'
// The platform's outputs (AdCodicem/infra), repository variables until its pull request is applied
// and they are written here: without the API's identity, the stack deploys none of the API.
param apiIdentityId = readEnvironmentVariable('AZURE_API_IDENTITY_ID', '')
param migrationsIdentityId = readEnvironmentVariable('AZURE_MIGRATIONS_IDENTITY_ID', '')
param logAnalyticsWorkspaceId = readEnvironmentVariable('AZURE_LOG_ANALYTICS_WORKSPACE_ID', '')
param actionGroupId = readEnvironmentVariable('AZURE_ACTION_GROUP_ID', '')
param googleClientId = readEnvironmentVariable('GOOGLE_CLIENT_ID', '')
// What runs is deploy.yml's: it hands the images deployed, or the release's on a first deployment,
// and moves them itself after the migrations (an infrastructure update never changes them).
param apiImage = readEnvironmentVariable('API_IMAGE', '')
param migrationsImage = readEnvironmentVariable('MIGRATIONS_IMAGE', '')
// true once the maintainer has set the vault's two secrets (infra/README.md).
param apiSecretsSet = false
// The managed certificate's name once api.atlas-gourmand.fr is bound by hand (infra/README.md).
param apiCertificateName = ''

param tags = {
  site: 'atlas-gourmand'
  managedBy: 'AdCodicem/atlas-gourmand'
}
