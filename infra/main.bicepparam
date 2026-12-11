using 'main.bicep'

param domain = 'atlas-gourmand.fr'
param staticWebAppLocation = 'westeurope'
param staticWebAppSku = 'Free'

// true once OVH delegates atlas-gourmand.fr to the zone's name servers.
param bindCustomDomain = false

// Copied from the OVH zone before the delegation moves.
param mxRecords = []
param txtRecords = []
param cnameRecords = []

param tags = {
  site: 'atlas-gourmand'
  managedBy: 'AdCodicem/atlas-gourmand'
}
