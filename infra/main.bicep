// Atlas Gourmand's own Azure resources, in rg-atlas-gourmand: the static web app
// that serves the prerendered site, the DNS zone of its domain, and the API's
// resources (api.bicep, ADR 0020) once the platform's identities exist. The resource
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

@description('TXT records to keep from the previous DNS host (verifications); the apex\'s SPF and the sending subdomain\'s records are written below.')
param txtRecords txtType[]

@description('What the apex\'s SPF includes (the mail host kept from OVH).')
param spfIncludes string[]

@description('The subdomain the journal\'s emails are sent from, through Scaleway (ADR 0021).')
param mailSubdomain string

@description('Id of the Scaleway project that subdomain belongs to (not a secret), which the API sends with.')
param scalewayProjectId string

@description('The subdomain\'s DKIM record, as Scaleway\'s domain page gives it (#168): its name relative to the zone, its value whole. While the value is empty, none of the subdomain\'s records is written.')
param mailDkim { name: string, value: string }

@description('The DMARC policy of that subdomain.')
param dmarcPolicy string

@description('Other CNAME records to keep from the previous DNS host (DKIM).')
param cnameRecords cnameType[]

@description('Region of the API, its database and its vault (in the EU).')
param apiLocation string

@description('Resource id of the API\'s user-assigned identity, from the platform repository; empty deploys none of the API\'s resources.')
param apiIdentityId string

@description('Resource id of the migrations\' user-assigned identity, from the platform repository.')
param migrationsIdentityId string

@description('Resource id of the platform\'s Log Analytics workspace.')
param logAnalyticsWorkspaceId string

@description('Resource id of the platform\'s action group the free offer\'s alert notifies.')
param actionGroupId string

@description('The API\'s image by digest: the one deployed (deploy.yml reads it), or the release\'s on a first deployment.')
param apiImage string

@description('The migrations\' image by digest, as for apiImage.')
param migrationsImage string

@description('Google\'s OAuth client id (repository variable GOOGLE_CLIENT_ID).')
param googleClientId string

@description('Create the API\'s container app. Leave false until the vault holds its secrets (infra/README.md).')
param apiSecretsSet bool

@description('Name of api.<domain>\'s managed certificate once bound by hand (infra/README.md); empty declares no binding.')
param apiCertificateName string

@description('Tags applied to every resource.')
param tags object

var deployApi = !empty(apiIdentityId)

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

// The API's resources wait for the platform's identities (AdCodicem/infra): without them the
// stack keeps the site alone.
module api 'api.bicep' = if (deployApi) {
  params: {
    location: apiLocation
    domain: domain
    apiIdentityId: apiIdentityId
    migrationsIdentityId: migrationsIdentityId
    logAnalyticsWorkspaceId: logAnalyticsWorkspaceId
    actionGroupId: actionGroupId
    apiImage: apiImage
    migrationsImage: migrationsImage
    googleClientId: googleClientId
    scalewayProjectId: scalewayProjectId
    apiSecretsSet: apiSecretsSet
    apiCertificateName: apiCertificateName
    siteOrigin: 'https://www.${domain}'
    tags: tags
  }
}

// api.<domain> points at the container app; asuid.api proves the domain is ours, which binding it
// needs. Both exist before the binding by hand (infra/README.md).
var apiCnames = deployApi && apiSecretsSet
  ? [
      {
        name: 'api'
        ttl: 3600
        cnameRecord: {
          cname: api!.outputs.appFqdn
        }
      }
    ]
  : []
var apiTxts = deployApi
  ? [
      {
        name: 'asuid.api'
        ttl: 3600
        txtRecords: [{ value: [api!.outputs.verificationId] }]
      }
    ]
  : []

// The apex's SPF names the mail host alone: the journal's emails leave from a subdomain of their
// own (ADR 0021), which holds the four records Scaleway checks: its SPF, its DKIM key, a DMARC
// policy, and an MX on Scaleway's black hole — nobody reads what is sent there, but some receivers
// doubt a sender whose domain takes no mail.
var spf = join(concat(['v=spf1'], map(spfIncludes, host => 'include:${host}'), ['-all']), ' ')
// A TXT record's string holds 255 characters at most: a longer key is written in several, which its
// readers join.
var dkimLength = length(mailDkim.value)
var dkimStrings = map(
  range(0, (dkimLength + 254) / 255),
  i => substring(mailDkim.value, i * 255, min(255, dkimLength - i * 255))
)
var mailTxts = concat(
  [
    {
      name: '@'
      ttl: 3600
      txtRecords: [{ value: [spf] }]
    }
  ],
  empty(mailDkim.value)
    ? []
    : [
        {
          name: mailSubdomain
          ttl: 3600
          txtRecords: [{ value: ['v=spf1 include:_spf.tem.scaleway.com -all'] }]
        }
        {
          name: mailDkim.name
          ttl: 3600
          txtRecords: [{ value: dkimStrings }]
        }
        {
          name: '_dmarc.${mailSubdomain}'
          ttl: 3600
          txtRecords: [{ value: [dmarcPolicy] }]
        }
      ]
)
var mailMxs = empty(mailDkim.value)
  ? []
  : [
      {
        name: mailSubdomain
        ttl: 3600
        mxRecords: [{ preference: 10, exchange: 'blackhole.tem.scaleway.com' }]
      }
    ]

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
      apiCnames,
      cnameRecords
    )
    mx: concat(mxRecords, mailMxs)
    txt: concat(mailTxts, apiTxts, txtRecords)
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

@description('Resource id of the API\'s vault, the scope of the platform\'s role assignments for the API; empty before the API\'s resources exist.')
output apiVaultId string = deployApi ? api!.outputs.vaultId : ''

@description('Name of the API\'s container app (repository variable AZURE_API_APP).')
output apiAppName string = deployApi ? api!.outputs.appName : ''

@description('Name of the migrations\' job (repository variable AZURE_MIGRATIONS_JOB).')
output migrationsJobName string = deployApi ? api!.outputs.jobName : ''
