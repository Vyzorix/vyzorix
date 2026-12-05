# Document index

These are the public docs for Vyzorix. They cover what the product does, how to run
it, how to put a phone online, and how to build and deploy apps to it.

Vyzorix turns an Android phone you already own into a personal Linux server you can
reach from anywhere. It is built for one to five devices, and it is not production
infrastructure.

## Start here

- [What Vyzorix is](overview.md) — the product in one page, and what it is not.

## Server

- [The server](server.md) — the control plane, its features, and the console.
- [Self-hosting](self-hosting.md) — run the server and console yourself.
- [Accounts and sharing](accounts.md) — organizations, roles, invitations and API keys.
- [Deploying an application](deploy.md) — from `vyzorix.toml` to a running app.

## Automation

- [Provision from git](provisioning.md) — host apps from GitHub, GitLab or any git host.
- [API access](api-access.md) — reach a device from any machine with a service account.

## Android

- [The Android service](android.md) — install the agent and bring a device online.
- [Using a device](android-usage.md) — terminal, apps, Docker, USB and telemetry.
- [The Debian container](container.md) — the Linux environment on the phone.

## Tools

- [The Vyzorix CLIs](cli.md) — the deploy CLI and the on-device CLI.
- [The builder](builder.md) — turn a project into a digest-pinned artifact.

## Reference

- [The `vyzorix.toml` manifest](manifest.md) — every field, explained.
- [Error codes](errors.md) — every code the API can return.

---

Vyzorix is licensed under GPL-3.0. The `vyzorix-server` repository becomes private
after launch; clone or fork it while it is public if you want to self-host from
source.
