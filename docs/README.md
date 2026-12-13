# Document index

Every public Vyzorix document, grouped by task. The same list is on the
[documentation home](README.md).

## Start here

- [What Vyzorix is](overview.md) — the product, the pieces, and what it is not.
- [Using the console](console.md) — every screen, and what it is for.
- [Glossary](glossary.md) — the words this platform uses.

## Server

- [The server](server.md) — the control plane and its features.
- [Self-hosting](self-hosting.md) — requirements, configuration and first run.
- [Accounts and sharing](accounts.md) — organizations, roles, invitations and grants.
- [Account security](security.md) — sign-in, MFA, passkeys, sessions and step-up.
- [Organisation SSO](sso.md) — sign in through an organisation's OpenID Connect provider.
- [Personal API keys](api-keys.md) — scopes, quotas, rotation.
- [Deploying an application](deploy.md) — manifest to running app.
- [Deploy credentials and secrets](deploy-credentials-and-secrets.md) — CI tokens and the
  encrypted secret channel.

## Operations

- [Telemetry](telemetry.md) — what is collected, and where to read it.
- [Alerting](alerting.md) — rules, contact points, routing and on-call.
- [Updates and OTA](updates.md) — versions and rollouts.
- [Assets and installs](assets.md) — read the published releases, see what a device has, and
  push an asset to it.
- [Commands](commands.md) — risk tiers, confirmation and delivery.

## Marketing

- [Publishing to a Facebook Page](marketing-facebook.md) — connect a Page, then write,
  schedule and publish posts.

## Automation

- [Provision from git](provisioning.md) — host apps from GitHub, GitLab or any git host.
- [API access](api-access.md) — reach a device from any machine with a service account.

## Android

- [The Android service](android.md) — install the agent and bring a phone online.
- [Using a device](android-usage.md) — terminal, apps, Docker, USB and telemetry.
- [The Debian container](container.md) — the Linux environment on the phone.
- [The on-device CLI](device-cli.md) — the full command index.
- [The terminal](terminal.md) — the CLI, toolbar, keys, recordings and the container filesystem.

## Tools

- [The Vyzorix CLIs](cli.md) — the deploy CLI and the on-device CLI.
- [The builder](builder.md) — produce a digest-pinned artifact.
- [The build recipe](build-recipe.md) — `vyzorix.build.toml`, field by field.

## Reference

- [The `vyzorix.toml` manifest](manifest.md) — every field.
- [Error codes](errors.md) — every code the API can return.
- [Troubleshooting](troubleshooting.md) — symptom, check, fix.
- [Release notes](releases.md) — versions and what shipped.

## Outside these docs

- [The Android agent](https://github.com/Vyzorix/vyzorix-android) — releases and source.
- [The deploy CLI](https://github.com/Vyzorix/vyzorix-cli) — releases and source.
- [The builder](https://github.com/Vyzorix/vyzorix-builder) — releases and source.
- [The manifest spec](https://github.com/Vyzorix/vyzorix-spec) — schema and validators.
