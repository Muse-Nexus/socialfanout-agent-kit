# n8n workflows for Social Fanout

Each workflow ends in one **HTTP Request** node that calls
`POST https://socialfanout.com/v1/publish`. No community node is needed.

| File | What it does |
| --- | --- |
| `post-to-social-networks.json` | Run by hand: one post to several networks. The simplest starting point. |
| `rss-to-social.json` | Checks an RSS feed every hour and posts each new item (title, then link). |
| `rotating-evergreen-posts.json` | Every weekday at 9am, posts the next item from a list you keep in a Code node. |

## Setup (the same for all three)

1. In n8n, choose **Import from File** and pick a workflow.
2. Open the **Publish with Social Fanout** node and create a **Header Auth**
   credential: Name `x-api-key`, Value your Social Fanout API key (it starts
   with `spk_`). The key stays in n8n's credential store, not in the workflow.
3. Set `targets` to the networks you want, using the platform names of your
   connected accounts, for example `bluesky`, `threads`, `linkedin`, `twitter`
   or `discord`.
4. Every workflow ships with `dryRun` set to **true**. Run it once and check
   the result. Nothing is posted.
5. Set `dryRun` to **false** when the dry run comes back `ok`.

## Reading the result

The response has a `results` array, one entry per network, with `ok`,
`status`, `jobId` or an error `code`, and a `summary` with the counts. If one
network fails, fix it and re-run for that network only. A second run of the
whole workflow would post again to the networks that already succeeded.

## Tested

Imported and run in n8n 2.50.8. The request each workflow sends was captured
and checked against the API reference. The header credential and the live API
call need your own key, so they are yours to test with the dry run.
