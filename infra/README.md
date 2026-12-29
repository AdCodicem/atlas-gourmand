# Infrastructure

Atlas Gourmand's own Azure resources, in `rg-atlas-gourmand`: the static web app
`stapp-atlas-gourmand` (Free plan, East US 2), the DNS zone `atlas-gourmand.fr`,
and the API's resources in France Central (ADR 0020). The resource group, the
identities and their role assignments, the budget, the shared Log Analytics
workspace and the action group come from the private platform repository
`AdCodicem/infra` (ADR 0006).

| File               | Content                                                                  |
| ------------------ | ------------------------------------------------------------------------ |
| `main.bicep`       | the site's resources, the zone's records, and the API's module           |
| `api.bicep`        | the API's: Container Apps environment, app and job, Azure SQL, Key Vault |
| `main.bicepparam`  | every value: domain, regions, mail records, the API's switches           |
| `bicepconfig.json` | linter rules; the security ones are errors                               |

## Deploying

Run **deploy** from the Actions tab, on `main`: CI, then the deployment stack
`atlas-gourmand` (what-if in the job summary), then the prerendered site. A
merge deploys nothing.

GitHub variables of the repository (identifiers, not secrets), from the
platform's outputs: `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_CLIENT_ID`,
`AZURE_PLAN_CLIENT_ID`, `AZURE_RESOURCE_GROUP` (`rg-atlas-gourmand`),
`AZURE_STATIC_WEB_APP` (`stapp-atlas-gourmand`), `SITE_URL`
(`https://www.atlas-gourmand.fr`); for the API, `AZURE_API_IDENTITY_ID`,
`AZURE_MIGRATIONS_IDENTITY_ID`, `AZURE_LOG_ANALYTICS_WORKSPACE_ID`,
`AZURE_ACTION_GROUP_ID` (the platform's outputs, read by `main.bicepparam`),
`AZURE_API_APP` (`ca-atlas-gourmand-api`), `AZURE_MIGRATIONS_JOB`
(`caj-atlas-gourmand-migrations`) and `GOOGLE_CLIENT_ID`.

## Bringing the API online (once, M06)

Each step waits for the one before; until the first, the stack holds the site
alone, and every deployment works as before.

1. **The platform's identities** (`AdCodicem/infra#12`, applied by the
   maintainer): `id-atlas-gourmand-api` and `id-atlas-gourmand-migrations` in
   `rg-platform`; the deploy identity's Managed Identity Operator on both (to
   assign them, nothing more) and its custom role on the Log Analytics
   workspace (read and `sharedKeys`), which the environment's diagnostic
   setting needs; the action group. Set the variables from the platform
   stack's outputs (`az stack sub show --name platform --query outputs`):
   `AZURE_API_IDENTITY_ID` and `AZURE_MIGRATIONS_IDENTITY_ID` from
   `workloadIdentities[].resourceId`, `AZURE_LOG_ANALYTICS_WORKSPACE_ID` from
   `logAnalyticsWorkspaceId`, `AZURE_ACTION_GROUP_ID` from `actionGroupId`;
   and `GOOGLE_CLIENT_ID`. The identities' client ids are read from their
   resources by the template (the app's `AZURE_CLIENT_ID`, the database
   administrator's and the API's user's SIDs: a service principal is named by
   its client id in Azure SQL, never its object id).
2. **Deploy** (a release since M06 slice 4, whose tag carries the images): the stack creates the environment, the migrations'
   job, the database server and its database, the vault
   `kv-atlas-gourmand` and its key `data-protection`, the logs' link, the alert
   and `asuid.api`. The container app waits: its secrets aren't in the vault
   yet. The subscription's owner first registers the providers it uses for the
   first time (`az provider register --wait --namespace Microsoft.App`, then
   `Microsoft.Sql` and `Microsoft.KeyVault`): the deploy identity can't.
3. **The platform's role assignments** on the vault: a one-line pull request
   in `AdCodicem/infra` sets `keyVaultName: 'kv-atlas-gourmand'` in the site's
   entry, which grants the API's identity Key Vault Secrets User and Key Vault
   Crypto User on that vault alone (the output `apiVaultId` is its id). It can
   only follow the deployment that created the vault.
4. **The secrets**, set by the maintainer, never in Bicep nor in GitHub (the
   vault is RBAC: the maintainer needs Key Vault Secrets Officer on it first):

   ```bash
   # Each value is pasted at a hidden prompt: never in a command, the shell's history nor the output.
   for name in scaleway-secret-key google-client-secret turnstile-secret-key; do
     read -rsp "$name: " value; echo
     printf '%s' "$value" | az keyvault secret set --vault-name kv-atlas-gourmand --name "$name" --file /dev/stdin --output none
   done; unset value
   ```

5. Set `apiSecretsSet = true` in `main.bicepparam` (a pull request), and
   `AZURE_API_APP` and `AZURE_MIGRATIONS_JOB`; the next deployment, of a release
   after `v1.2.0` (the first to read these three secrets), creates the
   container app and the `api` CNAME, then its `api` job runs the migrations
   (which create the API's database user from its client id) and deploys the
   release's revision.
6. **The API's domain, bound once by hand**, as the site's were: a deployment
   that creates a managed certificate waits on a validation the deploy
   identity can't read.

   ```bash
   az containerapp hostname add -g rg-atlas-gourmand -n ca-atlas-gourmand-api --hostname api.atlas-gourmand.fr
   az containerapp hostname bind -g rg-atlas-gourmand -n ca-atlas-gourmand-api --hostname api.atlas-gourmand.fr \
     --environment cae-atlas-gourmand --validation-method CNAME
   az containerapp env certificate list -g rg-atlas-gourmand -n cae-atlas-gourmand --managed-certificates-only \
     --query "[?properties.subjectName=='api.atlas-gourmand.fr'].name" -o tsv
   ```

   Write that name into `apiCertificateName` (a pull request): the binding is then
   part of the stack. Update the infrastructure only once it is merged: an empty
   name takes the domain off the API.

7. **Scaleway's records** (#168) for `notifications.atlas-gourmand.fr`, the
   subdomain the emails leave from: the project's id into `scalewayProjectId`,
   the DKIM record of its domain page into `mailDkim`; its SPF, its MX and its
   `_dmarc` are then written with it. The apex's SPF stays the mail host's
   alone. The secret key comes from an IAM application whose policy only sends
   emails, in that project. It expires after a year: put the next one into the
   vault as in step 4 (the API takes it within half an hour, without a
   deployment), then delete the old one at Scaleway.
8. **The images' packages** on `ghcr.io`, after their first push: made public
   and linked to this repository (the package's settings).
9. The release that sets `VITE_API_ORIGIN=https://api.atlas-gourmand.fr` in
   `apps/site/.env.production` signs readers in there, the forms that send an
   email checked by the widget whose site key the file already holds (ADR 0022),
   and `pnpm test:host` checks the API from then on.

The platform's identities can also be written into `main.bicepparam` once
stable, in place of the variables.

## Leaving the free offer (once)

The database was created on Azure SQL's free offer and moves to the Basic tier
(ADR 0007, amended). By hand and **before the next deployment of the
infrastructure**, which declares the Basic tier: Azure takes the two updates one
after the other, never together, and the database keeps its data. In the portal,
`atlasdb` › **Compute + storage**, as an owner:

1. Remove the **Free tier** and apply (not « Continue using database for
   additional charges », which keeps the offer and has no ceiling). It is for
   good. Wait for the update to complete: until the next step, the database is
   billed by the second while it is awake.
2. Choose the service tier **Basic** (5 DTU, 2 GB), check the price, and apply.

Then check that a sign-in answers, and delete the alert the stack no longer
declares, which it leaves behind:

```bash
az sql db show -g rg-atlas-gourmand -s sql-atlas-gourmand -n atlasdb \
  --query "{tier:currentServiceObjectiveName, free:useFreeLimit, status:status}"
az monitor metrics alert delete -g rg-atlas-gourmand -n alert-atlas-gourmand-free-offer
```

## Moving the domain from OVH (once)

1. Copy the records to keep from the OVH zone (mail: MX, SPF, DKIM, DMARC) into
   `mxRecords`, `txtRecords` and `cnameRecords` of `main.bicepparam`, and deploy.
2. At OVH, replace the domain's DNS servers with the zone's four name servers
   (`az network dns zone show -g rg-atlas-gourmand -n atlas-gourmand.fr --query nameServers`).
   The domain stays registered at OVH. Wait for the delegation
   (`dig NS atlas-gourmand.fr` answers Azure's servers).
3. Bind both names by hand, once, signed in with `az login` as an owner. The first
   binding can't come from **deploy**: Azure serves its status at subscription
   scope, where the deploy identity reads nothing, and the deployment hangs.

   ```bash
   az staticwebapp hostname set -g rg-atlas-gourmand -n stapp-atlas-gourmand --hostname www.atlas-gourmand.fr
   az staticwebapp hostname set -g rg-atlas-gourmand -n stapp-atlas-gourmand --hostname atlas-gourmand.fr \
     --validation-method dns-txt-token --no-wait
   az staticwebapp hostname show -g rg-atlas-gourmand -n stapp-atlas-gourmand --hostname atlas-gourmand.fr \
     --query validationToken -o tsv
   az network dns record-set txt add-record -g rg-atlas-gourmand -z atlas-gourmand.fr -n '@' -v <token>
   ```

   The apex is ready once `hostname show` reports `Ready`, an hour or more later.

4. Set `bindCustomDomain = true` in `infra/main.bicepparam` and deploy: both bindings
   are then part of the stack, `www.atlas-gourmand.fr` becomes the default domain, to
   which the apex redirects, and the validation token, no longer needed, goes away.
5. DNSSEC: the deployment signs the zone. Read its DS record and enter it at OVH
   (domain › DS records; OVH's own DNSSEC stays off, its servers no longer answer):

   ```bash
   az network dns zone show -g rg-atlas-gourmand -n atlas-gourmand.fr \
     --query "signingKeys[?delegationSignerInfo].delegationSignerInfo" -o json
   ```

   Key tag, algorithm 13, digest type 2 and its digest. Before ever leaving Azure
   DNS, remove the DS at OVH and wait for it to expire, as the move here did.

The apex can't be a CNAME, which is why it never worked at OVH: Azure DNS
answers it with an alias record pointing at the static web app.
