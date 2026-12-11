using 'main.bicep'

param domain = 'atlas-gourmand.fr'
param staticWebAppLocation = 'westeurope'
param staticWebAppSku = 'Free'

// true once OVH delegates atlas-gourmand.fr to the zone's name servers.
param bindCustomDomain = false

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
