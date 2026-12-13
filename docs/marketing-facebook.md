# Publishing to a Facebook Page

Vyzorix can publish to a Facebook Page from the console: write a post, save it as a
draft, schedule it, or send it now. The connection belongs to one organisation, and
only people with the marketing permission can see it.

The public Vyzorix Page is at
[facebook.com/1533984456463972](https://www.facebook.com/1533984456463972) — follow
it for release notes and product updates.

## Who can use it

Publishing to a public Page is outward-facing, so it is not part of any default
role:

- **Super admin** — full access.
- **Admin, operator, viewer** — no access by default. A super admin can issue a
  **time-boxed grant** from **Permissions** (1–1440 minutes). When it expires, the
  Marketing → Facebook page disappears again.

The console hides the page when you do not hold the permission, and the API refuses
the request even if you open the URL directly.

## What you need

- A **Meta app** of type *Business* with the **“Manage everything on your Page”**
  use case.
- A **business portfolio** that owns the Page. If the Page was created on a personal
  profile, claim it into the portfolio first.
- A **system user** in that portfolio with the Page assigned as **Manage Page**
  (full control).
- A **system-user token** with these scopes:
  `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`,
  `pages_manage_metadata`.
- The token must be generated **after** the Page is assigned. A token generated
  earlier has no Page in its scope and cannot publish.

## Set up Meta

1. Open [developers.facebook.com/apps](https://developers.facebook.com/apps) and
   choose **Create app**.
2. Name it, choose **Business**, and pick the **“Manage everything on your Page”**
   use case. Create it.
3. Link your business portfolio to the app (App → **Settings → Basic**).
4. In **Business Settings → Accounts → Pages**, add the Page to the portfolio.
5. In **Business Settings → Users → System users**, add a system user (for example
   `vyzorix-publisher`, role Admin).
6. Assign the Page: system user → **Assign assets → Pages** → select the Page →
   enable **Manage Page** → Save.
7. Generate the token: system user → **Generate new token** → choose the app →
   tick the four scopes above → copy the token. It is shown once.

You also need the **App ID** (App → Settings → Basic) and the **Page ID** (Page →
About, or the Page URL). Either the global id or the assigned id works; Vyzorix
resolves the id that accepts writes.

## Connect in Vyzorix

1. Open **Marketing → Facebook**.
2. Paste the **App ID**, **Page ID** and **Page access token**. The app secret is
   optional; it is stored for future use.
3. Choose **Connect and verify**. Vyzorix calls Meta before saving, so a bad token
   fails here rather than on the first post.
4. Press **Test** at any time to re-check the connection.

The token is stored encrypted, scoped to your organisation, and never shown again.
The page displays only whether a secret and a token are present.

## The Page feed

The **Page feed** tab reads the Page through Graph, so it shows **every** post —
including posts written on Facebook itself. For each post you can:

- like or unlike the post as the Page (Facebook's API only exposes Like for Pages;
  other reaction types need a user token),
- comment as the Page, like or delete a comment,
- share the post to the Page's feed,
- edit the message, or delete the post from Facebook.

The tab also shows followers, Page likes and the number of posts. What you can do is
bounded by the token's scopes: for example, `pages_read_engagement` is needed to
read the feed, and `pages_manage_posts` / `pages_manage_engagement` to act on it.
If an action is refused, Meta returns the missing permission in the error.

## Write, schedule and publish

- **Message** — up to 5000 characters.
- **Link** — optional, must start with `https://`.
- **Image URL** — optional, must start with `https://`; published as a photo post.
- **Schedule** — optional. Without a date the post is saved as a draft.
- **Save draft**, **Schedule**, or **Publish now**.

The queue shows each post's state:

| State | Meaning |
|:--|:--|
| `draft` | Saved, not scheduled. |
| `scheduled` | Waiting for its time. |
| `posting` | A worker is sending it now. |
| `posted` | Live on Facebook; the row links to the post. |
| `failed` | Meta rejected it, or retries ran out. The error is shown. |
| `canceled` | Not published. |

Transient errors (rate limits, Meta outages) are retried automatically after 1, 5,
15, 60 and 360 minutes. A permission error fails immediately. **Post now** retries a
failed post on demand.

## Troubleshooting

| Message | What it means | What to do |
|:--|:--|:--|
| `The global id … is not allowed for this call` | The token is not a Page token, or the Page is not assigned to the system user. | Assign the Page (step 6), then regenerate the token (step 7) and reconnect. |
| `this token cannot publish to the Page` | No publishable Page was found for the token. | Check the Page assignment, regenerate the token, reconnect. |
| `Invalid OAuth access token` | The token was revoked or the app secret changed. | Generate a new token and reconnect. |
| A scheduled post never runs | The connection is not healthy, or the scheduler is not running. | Press **Test**; if it fails, reconnect. |
| A post is `failed` after several tries | Meta kept returning a transient error. | Read the error, fix the Page or token, then press **Post now**. |

## Security

- The token and app secret are encrypted before they are stored.
- They are never returned by the API or displayed in the console.
- Every connection and post is scoped to one organisation; another organisation
  cannot read them, even with a valid session.
- Revoke access by disconnecting the Page, or by removing the Page from the system
  user in Meta Business Settings.

## Limits

- Post body: 5000 characters.
- Links and image URLs must be `https`.
- Retries: five attempts, then the post is marked failed.
- The scheduler checks for due posts every 30 seconds.
- Media is referenced by URL; uploading a file from the console is not supported yet.

## Not included yet

- Editing the Page profile (about, description, website) from the console.
- Instagram, Threads or cross-posting.
- Following other Pages or reading the Page's own following list.
