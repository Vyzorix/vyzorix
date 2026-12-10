# Vyzorix

**A personal Linux server on an Android phone you already own.**

Vyzorix turns one to five phones you already own into a small estate of Linux
machines you can reach from anywhere: a real Debian shell, your own applications, the
phone's APIs as commands, telemetry and alerts, and a deploy pipeline that ships signed
artifacts to the device.

It is a personal tool. It is not an MDM, it is not a device farm, and it is not
production infrastructure.

## What you get

- **A Linux box on a phone.** A Debian userspace under `proot`, a terminal from any
  browser, and `tmux` so a dropped connection does not kill your work.
- **Your own apps.** Declare an app in `vyzorix.toml`; the device verifies the signed
  config, checks every digest, and installs atomically.
- **The phone's APIs as commands.** Camera, battery, Wi-Fi, sensors, USB and more,
  through the on-device `vyzorix` CLI.
- **Telemetry and alerts.** CPU, memory, battery, thermal, network and storage, with
  alert rules, silences, escalation and on-call routing.
- **Sharing with permissions.** Invite someone, scope their access to one device, and
  revoke it at any time.
- **No vendor cloud.** The server, console, CLI and builder are yours.

## Screenshots

The marketing page, in light and dark:

| Light | Dark |
|:--|:--|
| ![Vyzorix marketing page, light](screenshots/marketing-light.png) | ![Vyzorix marketing page, dark](screenshots/marketing-dark.png) |

The full console set — devices, telemetry, alerts, updates, provisioning, settings and
account security — is in [`screenshots/`](screenshots/).

## The pieces

| Repository | What it is | Stack |
|:--|:--|:--|
| [`vyzorix-server`](https://github.com/Vyzorix/vyzorix-server) | The control plane: REST + GraphQL API, web console, deploy signing. | Go, React |
| [`vyzorix-android`](https://github.com/Vyzorix/vyzorix-android) | The Android agent, device runtime and Debian container. | Kotlin, C++ |
| [`vyzorix-cli`](https://github.com/Vyzorix/vyzorix-cli) | The deploy CLI: login, build, deploy, secrets. | Go |
| [`vyzorix-builder`](https://github.com/Vyzorix/vyzorix-builder) | Cross-compiles artifacts and publishes them for the device. | C++17 |
| [`vyzorix-spec`](https://github.com/Vyzorix/vyzorix-spec) | The shared `vyzorix.toml` schema. | CUE / JSON Schema |

```text
  vyzorix.toml            vyzorix CLI              vyzorix-builder
  (the manifest)  ──▶     (login, deploy)   ──▶    (ARM64 + OCI)
                                                        │
                                                        ▼
                                              Vyzorix server (Go)
                                       REST · GraphQL · WebSocket · SQLite/Turso
                                                        │
                              ┌─────────────────────────┼─────────────────────────┐
                              ▼                         ▼                         ▼
                       Android devices           Web console                Alerts & audit
                    (agent + app container)      (/app)              telemetry · logs · paging
```

The manifest is the source of truth. The CLI talks to the server, the builder produces
the bytes the manifest references, and the server signs every command before a device
acts on it.

**Install the builder before your first deploy.** It is what compiles your application
into the ARM64 artifact the phone runs; without it, there is nothing to deploy into the
container.

## Documentation

The verified public documentation lives in [`docs/`](docs/README.md):

| Area | Pages |
|:--|:--|
| Start here | [What Vyzorix is](docs/overview.md), [Using the console](docs/console.md), [Glossary](docs/glossary.md) |
| Server | [The server](docs/server.md), [Self-hosting](docs/self-hosting.md), [Accounts](docs/accounts.md), [Security](docs/security.md), [Organisation SSO](docs/sso.md), [API keys](docs/api-keys.md), [Deploying](docs/deploy.md), [Credentials and secrets](docs/deploy-credentials-and-secrets.md) |
| Operations | [Telemetry](docs/telemetry.md), [Alerting](docs/alerting.md), [Updates](docs/updates.md), [Commands](docs/commands.md) |
| Automation | [Provision from git](docs/provisioning.md), [API access](docs/api-access.md) |
| Android | [The Android service](docs/android.md), [Using a device](docs/android-usage.md), [The container](docs/container.md), [On-device CLI](docs/device-cli.md), [The terminal](docs/terminal.md) |
| Tools | [The CLIs](docs/cli.md), [The builder](docs/builder.md), [Build recipe](docs/build-recipe.md) |
| Reference | [The manifest](docs/manifest.md), [Error codes](docs/errors.md), [Troubleshooting](docs/troubleshooting.md), [Release notes](docs/releases.md) |

The same pages are published at **<https://vyzorix.github.io/documentation/>**.

## Status

The server, the deploy CLI, the ARM64 builder and the Android agent are available now.
The web console launches in **January 2027**.

> **Self-hosting note.** The `vyzorix-server` repository becomes private after launch.
> Clone or fork it while it is public if you want to self-host from source.

## Security

Please do not open a public issue for a vulnerability. See [SECURITY.md](SECURITY.md)
for the private reporting channel.

## Licence

GPL-3.0. See [LICENSE](LICENSE).
