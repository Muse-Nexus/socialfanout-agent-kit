---
name: socialfanout
description: Publish finished posts to the user's connected social accounts through the Social Fanout REST API, with a dry run before every live post and one result per network. Use when the user asks to post, publish or cross-post to Instagram, Threads, Facebook Pages, X, LinkedIn, TikTok, Pinterest, Reddit, Bluesky or Discord and has a Social Fanout API key. Not for drafting content, analytics, comments, direct messages or buying a plan.
homepage: https://socialfanout.com/agents
metadata:
  openclaw:
    emoji: "📣"
    requires:
      bins:
        - curl
      env:
        - FANOUT_API_KEY
---

# Social Fanout

Social Fanout publishes a finished post to social accounts the user has already
connected at https://socialfanout.com. It does not write the post. One request
can go to one account or to as many as 20, and every destination reports its
own result.

This skill uses the REST API with `curl`. If your agent supports remote MCP
servers, the hosted connector at `https://socialfanout.com/mcp` does the same
job with a sign-in instead of an API key.

## Setup

1. The user needs a Social Fanout account with at least one connected social
   account. New accounts get a 7-day trial with no card.
2. The API key (it starts with `spk_`) must be in the environment as
   `FANOUT_API_KEY`. Never ask the user to paste the key into chat, and never
   print it.

Every request sends the key in a header:

```bash
-H "x-api-key: $FANOUT_API_KEY"
```

## Rules

1. Dry-run first, every time. Send `"dryRun": true` and show the user the
   result before anything goes live. A dry run does not contact the social
   network and does not use the plan's allowance.
2. Publish live only after the user has approved the exact text, media and
   destinations. If any of them changes, dry-run again.
3. Report each destination separately. A request that Social Fanout accepted
   is not proof that the post is visible on the network.
4. Never resend a whole batch after a partial failure. Destinations that
   already succeeded would post twice. Check the job first, then retry only
   the destination that failed.
5. If a request is refused because of the plan or its limits, tell the user
   what the error says. Do not start a purchase.

## See what is connected

```bash
curl -s https://socialfanout.com/v1/connections \
  -H "x-api-key: $FANOUT_API_KEY"
```

Use the platform names and connection IDs from this response. Do not guess
them. To see what each connected account can publish (formats, media counts,
text limits and required fields):

```bash
curl -s https://socialfanout.com/v1/publishing/capabilities \
  -H "x-api-key: $FANOUT_API_KEY"
```

## Dry-run a post

To several networks, using the one account connected on each:

```bash
curl -s https://socialfanout.com/v1/publish \
  -H "content-type: application/json" \
  -H "x-api-key: $FANOUT_API_KEY" \
  -d '{
    "text": "The post text, exactly as approved.",
    "targets": ["bluesky", "discord"],
    "dryRun": true
  }'
```

When more than one account is connected on the same platform, pin the account:

```json
{ "platform": "bluesky", "accountId": "conn_..." }
```

Media goes in `mediaUrls` as public HTTPS URLs:

```json
{ "text": "...", "mediaUrls": ["https://example.com/image.jpg"], "targets": ["bluesky"], "dryRun": true }
```

## Publish for real

Send the same body with `"dryRun": false`. Only do this after the user has
approved the dry run.

## Read the result

The response has a `results` array with one entry per destination and a
`summary` with `requested`, `succeeded` and `failed`. Top-level `ok` is true
only when every destination succeeded. A failed destination carries a `code`
and an `error` message.

To check one job later:

```bash
curl -s https://socialfanout.com/v1/jobs/JOB_ID \
  -H "x-api-key: $FANOUT_API_KEY"
```

## Limits to state plainly

- Which networks work depends on the user's connected accounts, their
  permissions and each network's own approval status. Read the capabilities
  response instead of assuming.
- Pinterest Pins publish immediately and cannot be scheduled.
- Scheduling is available through the hosted connector and the local MCP
  server. See https://socialfanout.com/docs/agents.md.

Full reference: https://socialfanout.com/docs/api.md
