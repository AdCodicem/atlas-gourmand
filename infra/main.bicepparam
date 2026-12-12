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
param txtRecords = [
  {
    name: '@'
    ttl: 3600
    txtRecords: [
      { value: ['v=spf1 include:mx.ovh.com -all'] }
    ]
  }
]
param cnameRecords = []

param tags = {
  site: 'atlas-gourmand'
  managedBy: 'AdCodicem/atlas-gourmand'
}
