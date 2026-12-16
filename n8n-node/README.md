# Social Fanout for n8n

Send one post to several connected accounts and see which destinations succeeded. If Bluesky accepts a post and Discord rejects it, you can retry Discord alone. The node uses one Social Fanout API credential. **Dry Run is on by default.**

[Start a seven-day trial without a card](https://socialfanout.com/login.html?mode=signup&next=%2Fdashboard%2Fsetup&ref=g1-n8n) · [Self-host Social Fanout](https://github.com/Muse-Nexus/social-fanout/blob/main/SELF_HOSTING.md) · [API reference](https://socialfanout.com/docs/api.md)

## Try it

On self-hosted n8n, follow the [manual installation guide](https://docs.n8n.io/integrations/community-nodes/installation/manual-install/). Run the following inside the n8n environment, then restart n8n.

```sh
mkdir -p ~/.n8n/nodes
cd ~/.n8n/nodes
npm install n8n-nodes-socialfanout@next
```

The `next` tag selects the release candidate. For the stable version, use `npm install n8n-nodes-socialfanout@0.1.0` once [npm lists that version](https://www.npmjs.com/package/n8n-nodes-socialfanout?activeTab=versions). Installation on n8n Cloud depends on n8n review. You can also [try the HTTP Request workflows](https://github.com/Muse-Nexus/socialfanout-agent-kit/tree/main/n8n) without installing a node.

1. In Social Fanout, connect a destination and create an API key. Account permissions vary by social network.
2. Import [Preview one post for Bluesky and Discord](https://github.com/Muse-Nexus/socialfanout-agent-kit/blob/main/n8n-node/examples/preview-post.json) using **Import from File**.
3. Open **Check destinations** and create a **Social Fanout API** credential. Paste your key into **API Key**. Keep the hosted base URL unless you operate your own trusted server. Requests send the key to this address.
4. Replace the example targets with the platform names for your connected accounts. Use **Connection → Get Many** to see them.
5. Keep **Dry Run** on and execute the workflow. This checks routing and limits without sending your post to any social network or consuming publishing allowance. A preview cannot predict every network error.

## Publish and check the result

Turn **Dry Run** off only when you want a live request. To schedule, set **Additional Fields → Scheduled At** before running. A live request can target up to 20 destinations. Inspect each item in `results` before retrying. When you receive a job ID, use **Job → Get** to check progress. An accepted job can still fail later.

| Resource | Operation | Result |
| --- | --- | --- |
| Post | Publish | Preview, publish or schedule text and optional public media URLs |
| Connection | Get Many | Accounts connected to this key |
| Provider | Get Many | Networks supported by this server |
| Job | Get | Receipt for one job ID |

## Development

From `n8n-node/`, run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run build`, `npm test`, `npm run lint` and `npm run scan`. The local scanner checks source and package contents. The published-package check also verifies provenance and the attested source. The node uses n8n API version 1 and is tested with n8n-workflow 2.50.7.

[MIT license](https://github.com/Muse-Nexus/socialfanout-agent-kit/blob/main/n8n-node/LICENSE)
