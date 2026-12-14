# Infrastructure

Atlas Gourmand's own Azure resources, in `rg-atlas-gourmand`: the static web app
`stapp-atlas-gourmand` (Free plan, East US 2) and the DNS zone `atlas-gourmand.fr`.
The resource group, the identities, the budget and the shared Log Analytics
workspace come from the private platform repository `AdCodicem/infra` (ADR 0006).

| File               | Content                                                 |
| ------------------ | ------------------------------------------------------- |
| `main.bicep`       | the resources                                           |
| `main.bicepparam`  | every value: domain, region, mail records kept from OVH |
| `bicepconfig.json` | linter rules; the security ones are errors              |

## Deploying

Run **deploy** from the Actions tab, on `main`: CI, then the deployment stack
`atlas-gourmand` (what-if in the job summary), then the prerendered site. A
merge deploys nothing.

GitHub variables of the repository (identifiers, not secrets), from the
platform's outputs: `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_CLIENT_ID`,
`AZURE_PLAN_CLIENT_ID`, `AZURE_RESOURCE_GROUP` (`rg-atlas-gourmand`),
`AZURE_STATIC_WEB_APP` (`stapp-atlas-gourmand`), `SITE_URL`
(`https://www.atlas-gourmand.fr`).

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
