# Social Fanout agent kit

Everything an AI agent or automation needs to publish through
[Social Fanout](https://socialfanout.com): a hosted MCP connector, a Claude
plugin, a plain REST skill for agents that run shell commands, and n8n
workflows.

Social Fanout publishes a finished post to social accounts you have already
connected. Dry-run first, then publish or schedule, with one result per
account. Publishing is currently available for eligible connected accounts on
Instagram, Threads, Facebook Pages, LinkedIn member profiles, TikTok, X,
Pinterest, Reddit, Bluesky and Discord. Availability depends on each account's
permissions and on each network.

You need a Social Fanout account with at least one connected social account.
[Start a seven-day trial without a card](https://socialfanout.com/login.html?mode=signup&next=%2Fdashboard%2Fsetup).

## Pick your route

| You use | Use this | Sign-in |
| --- | --- | --- |
| Claude (web, desktop, mobile) | Hosted connector: add `https://socialfanout.com/mcp` as a custom connector | OAuth |
| Claude Code | `claude mcp add --transport http social-fanout https://socialfanout.com/mcp`, or the plugin below | OAuth |
| Codex | `codex plugin marketplace add Muse-Nexus/socialfanout-agent-kit`, then install Social Fanout | OAuth |
| Antigravity | `agy plugin install ./antigravity/social-fanout` from a clone of this repo | OAuth |
| Cursor, Grok, Gemini CLI and other MCP clients | The hosted MCP URL `https://socialfanout.com/mcp` (manifests for each are in this repo) | OAuth |
| OpenClaw, Hermes and other agents that run shell commands | The REST skill in `skills/socialfanout` | API key in `FANOUT_API_KEY` |
| n8n | [Import a dry-run workflow](n8n/) or [install the community node](https://github.com/Muse-Nexus/n8n-nodes-socialfanout) | API key in an n8n credential |
| Your own code | The REST API: https://socialfanout.com/docs/api.md | API key |

Directory listings in Claude, ChatGPT and other marketplaces are subject to
each provider's review. Until a listing is live, add the connector by URL.

## Claude plugin

In Claude Code 2.1.275 or later:

```
/plugin install social-fanout --marketplace Muse-Nexus/socialfanout-agent-kit
```

The plugin lives in `claude/social-fanout`. It points Claude at the hosted
connector and adds a publishing skill that keeps the dry run, the approval and
the per-account receipt in order.

## Codex plugin

The Codex plugin lives in `plugins/social-fanout`, listed by
`.agents/plugins/marketplace.json`. It connects Codex to the hosted connector
and adds the same publishing skill as the Claude plugin.

## Antigravity plugin

The Antigravity plugin lives in `antigravity/social-fanout`, with the hosted
connector in `mcp_config.json` and the same publishing skill.

## REST skill

`skills/socialfanout/SKILL.md` is one markdown file. It teaches an agent to
list connections, dry-run, publish and read results with `curl`. It needs
`curl` and the `FANOUT_API_KEY` environment variable, and nothing else.

Put your key in the environment yourself. Never paste it into a chat.

## n8n workflows

Three importable workflows that end in one HTTP Request node. See
[`n8n/README.md`](n8n/README.md).

## How publishing stays safe

- A dry run checks routing and your plan without contacting the social network
  and without using your allowance.
- On the hosted connector, a live publish must carry the confirmation token
  from a dry run of the same request.
- Every destination returns its own result. An accepted request is not proof
  that a post is visible, so check the job or the network itself.
- Your social-network credentials stay on Social Fanout's servers. Agents
  never receive them.

## Links

- Connector guide: https://socialfanout.com/connectors
- Agents guide: https://socialfanout.com/agents
- Quickstart: https://socialfanout.com/quickstart
- Privacy: https://socialfanout.com/privacy
- Terms: https://socialfanout.com/terms
- Support: hello@socialfanout.com

Built by Muse Nexus. MIT licensed. This repository holds the agent-facing
pieces: manifests, skills and workflows.
