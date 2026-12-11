# Infrastructure

Atlas Gourmand's own Azure resources, in `rg-atlas-gourmand`: the static web app
`stapp-atlas-gourmand` (Free plan, West Europe) and the DNS zone `atlas-gourmand.fr`.
The resource group, the identities, the budget and the shared Log Analytics
workspace come from the private platform repository `AdCodicem/infra` (ADR 0005).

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
3. Set `bindCustomDomain = true` and deploy: `www.atlas-gourmand.fr` is validated
   through its CNAME and gets its certificate.
4. In the portal, static web app › Custom domains › Add › **Custom domain on
   Azure DNS**, pick `atlas-gourmand.fr`: the apex is validated through a TXT
   record the portal writes. Its alias record already points at the app.
5. Set `www.atlas-gourmand.fr` as the default domain: the apex then redirects
   to it.

The apex can't be a CNAME, which is why it never worked at OVH: Azure DNS
answers it with an alias record pointing at the static web app.
