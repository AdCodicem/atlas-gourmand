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
param cnameRecords = []
// The journal's emails leave from notifications.atlas-gourmand.fr (ADR 0021): the project and the
// DKIM record Scaleway's domain page gives (#168): a public key, named after the project.
param mailSubdomain = 'notifications'
param scalewayProjectId = '2b86ab26-7452-4ac6-8773-f6923af13bdf'
param mailDkim = {
  name: '2b86ab26-7452-4ac6-8773-f6923af13bdf._domainkey.notifications'
  value: 'v=DKIM1; h=sha256; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAoFSsq0QTuXiiScuXTLHNEMfakSd/BKOZo9NoD+FtF5gNTtPP2C+C++J2xZmdpBS1w2p4O+imp/A8XICZnZBkuJyRN9SjQI9EUJFWHoWeYnM5rG5JssxAHC5eWLe8UIt7Vcdv3qyZm7FEar6jNzeWXF7EtIB/BjiepbSjWdNmU9Xmf/2YQLzCDI5RJKUzzMP4y15YbNuBYHxP/Bi4HK1+4nzaxKYy+sGIJEVZ0ea7JPInISHAM9QNSrtau1zlNkbqG/BAFTVDNPprDCzEg261su4iBl1jLGfxlEs6JbzMXy6MvLDmlN8g2ZbtRbBccIQzx/ZY0eEvc70JkeoEY3Wr4QIDAQAB'
}
// Receivers set apart what fails both SPF and DKIM for the subdomain. No aggregate reports: nobody
// would read them.
param dmarcPolicy = 'v=DMARC1; p=quarantine; adkim=r; aspf=r'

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
// The vault holds the API's three secrets, set by the maintainer (infra/README.md): the container app
// reads them as it starts.
param apiSecretsSet = true
// The managed certificate of api.atlas-gourmand.fr, bound once by hand (infra/README.md): empty, an
// update of the infrastructure would take the domain off the API.
param apiCertificateName = 'mc-cae-atlas-gour-api-atlas-gourma-9024'

param tags = {
  site: 'atlas-gourmand'
  managedBy: 'AdCodicem/atlas-gourmand'
}
