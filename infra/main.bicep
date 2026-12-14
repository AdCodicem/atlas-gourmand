// Atlas Gourmand's own Azure resources, in rg-atlas-gourmand: the static web app
// that serves the prerendered site, and the DNS zone of its domain. The resource
// group, the deploy and plan identities, the budget and the shared Log Analytics
// workspace come from the platform repository (AdCodicem/infra). Deployed as a
// deployment stack by .github/workflows/deploy.yml; values in main.bicepparam.
targetScope = 'resourceGroup'

import { mxType, txtType, cnameType } from 'br/public:avm/res/network/dns-zone:0.6.2'

@description('Apex domain of the site; the site itself is served on www.')
param domain string

@description('Region of the static web app: Static Web Apps is not offered in every region.')
param staticWebAppLocation string

@description('Plan of the static web app. Free covers today\'s site: two custom domains (www and the apex), three previews, 250 MB.')
@allowed([
  'Free'
  'Standard'
])
param staticWebAppSku string

@description('Declare the bindings of www and the apex. Leave false until both were bound once by hand: a deployment that creates a binding hangs.')
param bindCustomDomain bool

@description('Mail records to keep from the previous DNS host.')
param mxRecords mxType[]

@description('TXT records to keep from the previous DNS host (SPF, DMARC, verifications).')
param txtRecords txtType[]

@description('Other CNAME records to keep from the previous DNS host (DKIM).')
param cnameRecords cnameType[]

@description('Tags applied to every resource.')
param tags object

// The API is served on its own host (api.<domain>), not as a linked backend: the
// Free plan is enough until the site outgrows its quotas.
module site 'br/public:avm/res/web/static-site:0.9.6' = {
  params: {
    name: 'stapp-atlas-gourmand'
    location: staticWebAppLocation
    sku: staticWebAppSku
    stagingEnvironmentPolicy: 'Enabled'
    allowConfigFileUpdates: true
    provider: 'None'
    tags: tags
  }
}

module zone 'br/public:avm/res/network/dns-zone:0.6.2' = {
  params: {
    name: domain
    tags: tags
    // The apex can't be a CNAME: an alias record points it at the static web app.
    a: [
      {
        name: '@'
        ttl: 3600
        targetResourceId: site.outputs.resourceId
      }
    ]
    cname: concat(
      [
        {
          name: 'www'
          ttl: 3600
          cnameRecord: {
            cname: site.outputs.defaultHostname
          }
        }
      ],
      cnameRecords
    )
    mx: mxRecords
    txt: txtRecords
  }
}

// The zone is signed with DNSSEC; Azure rolls its signing keys. The chain of trust
// needs the zone's DS record at the registrar (OVH), entered by hand once: see
// infra/README.md.
module dnssec 'br/public:avm/res/network/dns-zone/dnssec-config:0.1.0' = {
  params: {
    dnsZoneName: domain
  }
  dependsOn: [
    zone
  ]
}

resource staticSite 'Microsoft.Web/staticSites@2025-03-01' existing = {
  name: 'stapp-atlas-gourmand'
}

// www is the site's address, the apex redirects to it. Both are bound once by hand
// before they are declared here (see infra/README.md): Azure serves the status of a new
// binding at subscription scope, where the deploy identity reads nothing, so the
// deployment that creates one hangs.
resource www 'Microsoft.Web/staticSites/customDomains@2025-03-01' = if (bindCustomDomain) {
  parent: staticSite
  name: 'www.${domain}'
  properties: {
    validationMethod: 'cname-delegation'
    // The other names redirect to the default domain. The type lacks this property, but
    // the API takes it, and an update that omits it turns the redirect off.
    #disable-next-line BCP037
    isDefault: true
  }
  dependsOn: [
    zone
  ]
}

resource apex 'Microsoft.Web/staticSites/customDomains@2025-03-01' = if (bindCustomDomain) {
  parent: staticSite
  name: domain
  properties: {
    validationMethod: 'dns-txt-token'
  }
  dependsOn: [
    zone
  ]
}

@description('Name of the static web app (repository variable AZURE_STATIC_WEB_APP).')
output staticWebAppName string = site.outputs.name

@description('Default host name of the static web app.')
output defaultHostname string = site.outputs.defaultHostname

@description('Name servers to set at the registrar.')
output nameServers array = zone.outputs.nameServers
