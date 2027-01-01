// The API's resources (ADR 0020), deployed by main.bicep once the platform's two workload
// identities exist: the Container Apps environment (consumption only), the API's container app
// and the migrations' job, the Azure SQL server and its database on the free offer, the Key Vault
// and its Data Protection key, the environment's logs sent to the platform's workspace, and the
// alert on the free offer. The identities and every role assignment come from the platform
// repository (AdCodicem/infra): the deploy identity may assign the identities to the app and the
// job (Managed Identity Operator), never act as them.
targetScope = 'resourceGroup'

@description('Region of the API, its database and its vault.')
param location string

@description('Apex domain; the API is served on api.<domain>.')
param domain string

@description('Resource id of the API\'s user-assigned identity (platform repository).')
param apiIdentityId string

@description('Resource id of the migrations\' user-assigned identity (platform repository): the database server\'s administrator.')
param migrationsIdentityId string

@description('Resource id of the platform\'s Log Analytics workspace.')
param logAnalyticsWorkspaceId string

@description('Resource id of the platform\'s action group the free offer\'s alert notifies.')
param actionGroupId string

@description('The API\'s image the app runs, by digest. A deployment of the infrastructure keeps the one deployed; deploy.yml\'s api job moves it.')
param apiImage string

@description('The migrations\' image the job runs, by digest; deploy.yml\'s api job moves it.')
param migrationsImage string

@description('Google\'s OAuth client id (not a secret); empty leaves Google\'s sign-in off.')
param googleClientId string

@description('Id of the Scaleway project the emails are sent with (ADR 0021; not a secret).')
param scalewayProjectId string

@description('Create the container app. Leave false until the vault holds the secrets it reads (infra/README.md): a reference to a missing secret fails the app\'s deployment.')
param apiSecretsSet bool

@description('Name of the managed certificate of api.<domain>, once the domain was bound by hand (infra/README.md); empty declares no binding.')
param apiCertificateName string

@description('The site\'s origin, the only one CORS lets in.')
param siteOrigin string

@description('Tags applied to every resource.')
param tags object

// The names the platform's role assignments and the README use.
var vaultName = 'kv-atlas-gourmand'
var databaseName = 'atlasdb'
var apiHost = 'api.${domain}'

// The secrets the app reads from the vault: their values are set by the maintainer, never here.
var mailSecret = 'scaleway-secret-key'
var googleSecret = 'google-client-secret'
var turnstileSecret = 'turnstile-secret-key'

// The identities live in the platform's resource group: read, never changed.
resource apiIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2024-11-30' existing = {
  scope: resourceGroup(split(apiIdentityId, '/')[2], split(apiIdentityId, '/')[4])
  name: last(split(apiIdentityId, '/'))
}

resource migrationsIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2024-11-30' existing = {
  scope: resourceGroup(split(migrationsIdentityId, '/')[2], split(migrationsIdentityId, '/')[4])
  name: last(split(migrationsIdentityId, '/'))
}

// Microsoft Entra authentication only: the migrations' identity is the administrator, the API's
// a database user it creates (by its client id, MigrationWorker), reading and writing alone.
// Public access, Azure's services only: the consumption environment has no fixed address.
resource sql 'Microsoft.Sql/servers@2025-01-01' = {
  name: 'sql-atlas-gourmand'
  location: location
  tags: tags
  properties: {
    minimalTlsVersion: '1.2'
    publicNetworkAccess: 'Enabled'
    administrators: {
      administratorType: 'ActiveDirectory'
      azureADOnlyAuthentication: true
      principalType: 'Application'
      login: migrationsIdentity.name
      // A service principal is named by its client id, not its object id.
      sid: migrationsIdentity.properties.clientId
      tenantId: migrationsIdentity.properties.tenantId
    }
  }
}

// 0.0.0.0 is Azure's services, not the internet.
resource sqlAzureServices 'Microsoft.Sql/servers/firewallRules@2025-01-01' = {
  parent: sql
  name: 'AllowAllWindowsAzureIps'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

// Who connected, who was refused, and every change to the users, roles and schema (ASVS V16.2):
// the server's audit, sent to the platform's workspace through master's diagnostic setting. No
// batch is audited: every query would be a line, and a cost.
resource sqlAudit 'Microsoft.Sql/servers/auditingSettings@2025-01-01' = {
  parent: sql
  name: 'default'
  properties: {
    state: 'Enabled'
    isAzureMonitorTargetEnabled: true
    auditActionsAndGroups: [
      'SUCCESSFUL_DATABASE_AUTHENTICATION_GROUP'
      'FAILED_DATABASE_AUTHENTICATION_GROUP'
      'DATABASE_PRINCIPAL_CHANGE_GROUP'
      'DATABASE_ROLE_MEMBER_CHANGE_GROUP'
      'DATABASE_PERMISSION_CHANGE_GROUP'
      'SCHEMA_OBJECT_CHANGE_GROUP'
    ]
  }
  // Azure Monitor receives the events once master's diagnostic setting exists.
  dependsOn: [
    sqlAuditLogs
  ]
}

resource master 'Microsoft.Sql/servers/databases@2025-01-01' existing = {
  parent: sql
  name: 'master'
}

#disable-next-line use-recent-api-versions
resource sqlAuditLogs 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  scope: master
  name: 'to-log-analytics'
  properties: {
    workspaceId: logAnalyticsWorkspaceId
    logs: [
      {
        category: 'SQLSecurityAuditEvents'
        enabled: true
      }
    ]
  }
}

// The free offer (100,000 vCore seconds and 32 GB a month): serverless, paused when idle, and
// paused until the next month when the allowance runs out — never billed. Awake, it spends at
// least half a vCore a second (0.68 billed, its memory's floor), the idle minutes before the pause
// included. Azure sets that delay itself on the free offer: it refuses any value but the default
// (« Only default value for auto pause delay is allowed »), which a what-if doesn't say.
resource database 'Microsoft.Sql/servers/databases@2025-01-01' = {
  parent: sql
  name: databaseName
  location: location
  tags: tags
  sku: {
    name: 'GP_S_Gen5'
    tier: 'GeneralPurpose'
    family: 'Gen5'
    capacity: 2
  }
  properties: {
    useFreeLimit: true
    freeLimitExhaustionBehavior: 'AutoPause'
    autoPauseDelay: 60
    minCapacity: json('0.5')
    maxSizeBytes: 34359738368
    zoneRedundant: false
    requestedBackupStorageRedundancy: 'Local'
  }
}

// Soft delete and purge protection: a deleted key would make every session and link unreadable.
// RBAC: the API's Secrets User and Crypto User are the platform's assignments on this vault.
resource vault 'Microsoft.KeyVault/vaults@2026-02-01' = {
  name: vaultName
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    enablePurgeProtection: true
    publicNetworkAccess: 'Enabled'
  }
}

// Wraps the Data Protection keys kept in the database (the cookie, Identity's tokens).
resource dataProtectionKey 'Microsoft.KeyVault/vaults/keys@2026-02-01' = {
  parent: vault
  name: 'data-protection'
  tags: tags
  properties: {
    kty: 'RSA'
    keySize: 2048
    keyOps: [
      'wrapKey'
      'unwrapKey'
    ]
  }
}

// Who read a secret or used the key, and who was refused (ASVS V16.2): the vault's audit events
// in the platform's workspace.
#disable-next-line use-recent-api-versions
resource vaultAudit 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  scope: vault
  name: 'to-log-analytics'
  properties: {
    workspaceId: logAnalyticsWorkspaceId
    logs: [
      {
        categoryGroup: 'audit'
        enabled: true
      }
    ]
  }
}

// Consumption only (no workload profile); its logs go to Azure Monitor, then the platform's
// workspace through the diagnostic setting below — no workspace key in the template.
resource environment 'Microsoft.App/managedEnvironments@2025-01-01' = {
  name: 'cae-atlas-gourmand'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'azure-monitor'
    }
    zoneRedundant: false
  }
}

// The only version that takes a category group; the linter knows no later one.
#disable-next-line use-recent-api-versions
resource environmentLogs 'Microsoft.Insights/diagnosticSettings@2021-05-01-preview' = {
  scope: environment
  name: 'to-log-analytics'
  properties: {
    workspaceId: logAnalyticsWorkspaceId
    logs: [
      {
        categoryGroup: 'allLogs'
        enabled: true
      }
    ]
  }
}

var connectionString = 'Server=tcp:${sql.properties.fullyQualifiedDomainName},1433;Database=${databaseName};Authentication=Active Directory Managed Identity;Encrypt=True'

// Started by deploy.yml with the release's image, before the API's revision; never by the API.
resource migrations 'Microsoft.App/jobs@2025-01-01' = {
  name: 'caj-atlas-gourmand-migrations'
  location: location
  tags: tags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${migrationsIdentityId}': {}
    }
  }
  properties: {
    environmentId: environment.id
    configuration: {
      triggerType: 'Manual'
      replicaTimeout: 600
      replicaRetryLimit: 0
      manualTriggerConfig: {
        parallelism: 1
        replicaCompletionCount: 1
      }
    }
    template: {
      containers: [
        {
          name: 'migrations'
          image: migrationsImage
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            { name: 'AZURE_CLIENT_ID', value: migrationsIdentity.properties.clientId }
            {
              name: 'ConnectionStrings__atlasdb'
              value: '${connectionString};User Id=${migrationsIdentity.properties.clientId}'
            }
            { name: 'Database__ApiUser__Name', value: apiIdentity.name }
            { name: 'Database__ApiUser__ClientId', value: apiIdentity.properties.clientId }
          ]
        }
      ]
    }
  }
}

// Zero to one replica on HTTP traffic: an in-memory rate limiter is exact with one (ADR 0020).
// Its secrets are references to the vault, read with its identity.
resource app 'Microsoft.App/containerApps@2025-01-01' = if (apiSecretsSet) {
  name: 'ca-atlas-gourmand-api'
  location: location
  tags: tags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${apiIdentityId}': {}
    }
  }
  properties: {
    environmentId: environment.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 8080
        transport: 'auto'
        allowInsecure: false
        customDomains: empty(apiCertificateName)
          ? []
          : [
              {
                name: apiHost
                bindingType: 'SniEnabled'
                certificateId: resourceId(
                  'Microsoft.App/managedEnvironments/managedCertificates',
                  environment.name,
                  apiCertificateName
                )
              }
            ]
      }
      secrets: [
        {
          name: mailSecret
          keyVaultUrl: '${vault.properties.vaultUri}secrets/${mailSecret}'
          identity: apiIdentityId
        }
        {
          name: googleSecret
          keyVaultUrl: '${vault.properties.vaultUri}secrets/${googleSecret}'
          identity: apiIdentityId
        }
        {
          name: turnstileSecret
          keyVaultUrl: '${vault.properties.vaultUri}secrets/${turnstileSecret}'
          identity: apiIdentityId
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'api'
          image: apiImage
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            { name: 'AZURE_CLIENT_ID', value: apiIdentity.properties.clientId }
            {
              name: 'ConnectionStrings__atlasdb'
              value: '${connectionString};User Id=${apiIdentity.properties.clientId}'
            }
            { name: 'DataProtection__KeyVaultKey', value: dataProtectionKey.properties.keyUri }
            { name: 'Accounts__SiteOrigin', value: siteOrigin }
            // The ingress is the only proxy in front of the API: its forwarded headers say the client.
            { name: 'Network__TrustForwardedHeaders', value: 'true' }
            { name: 'Mail__Scaleway__ProjectId', value: scalewayProjectId }
            { name: 'Mail__Scaleway__SecretKey', secretRef: mailSecret }
            { name: 'Turnstile__SecretKey', secretRef: turnstileSecret }
            { name: 'Authentication__Google__ClientId', value: googleClientId }
            { name: 'Authentication__Google__ClientSecret', secretRef: googleSecret }
          ]
          // /health never touches the database, nor does the API's start: a paused database
          // neither fails the probes nor is woken by them. The start takes about five seconds on a
          // quarter of a core; the startup probe asks often, since a reader waits, and gives it
          // fifty (ten failures at most, the platform's limit).
          probes: [
            {
              type: 'Startup'
              httpGet: { path: '/health', port: 8080 }
              initialDelaySeconds: 2
              periodSeconds: 5
              failureThreshold: 10
            }
            {
              type: 'Liveness'
              httpGet: { path: '/health', port: 8080 }
              periodSeconds: 30
            }
            {
              type: 'Readiness'
              httpGet: { path: '/health', port: 8080 }
              periodSeconds: 10
            }
          ]
        }
      ]
      scale: {
        minReplicas: 0
        maxReplicas: 1
        rules: [
          {
            name: 'http'
            http: {
              metadata: {
                concurrentRequests: '50'
              }
            }
          }
        ]
      }
    }
  }
}

// The budget never sees a pause, which costs nothing: this says when the month's allowance is
// four-fifths spent (80,000 of 100,000 vCore seconds).
resource freeOfferAlert 'Microsoft.Insights/metricAlerts@2026-01-01' = {
  name: 'alert-atlas-gourmand-free-offer'
  location: 'global'
  tags: tags
  properties: {
    description: 'The API\'s database has spent 80 % of its free monthly vCore seconds; it pauses until the next month when they run out.'
    severity: 2
    enabled: true
    scopes: [
      database.id
    ]
    evaluationFrequency: 'PT1H'
    windowSize: 'PT1H'
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
      allOf: [
        {
          criterionType: 'StaticThresholdCriterion'
          name: 'free-amount-consumed'
          metricNamespace: 'Microsoft.Sql/servers/databases'
          metricName: 'free_amount_consumed'
          operator: 'GreaterThan'
          threshold: 80000
          timeAggregation: 'Maximum'
        }
      ]
    }
    actions: [
      {
        actionGroupId: actionGroupId
      }
    ]
  }
}

@description('Host name of the container app\'s own address, the target of api.<domain>; empty before the app exists.')
output appFqdn string = apiSecretsSet ? app!.properties.configuration.ingress.fqdn : ''

@description('The environment\'s domain verification id, the value of asuid.api.')
output verificationId string = environment.properties.customDomainConfiguration.customDomainVerificationId

@description('Resource id of the vault: the scope of the platform\'s role assignments for the API.')
output vaultId string = vault.id

@description('Name of the container app (repository variable AZURE_API_APP).')
output appName string = 'ca-atlas-gourmand-api'

@description('Name of the migrations\' job (repository variable AZURE_MIGRATIONS_JOB).')
output jobName string = migrations.name
