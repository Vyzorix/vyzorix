# Release notes

What has shipped, what version each piece is on, and what is still being built.

## Current versions

| Piece | Version | Where |
|:--|:--|:--|
| Deploy CLI | `v0.1.2` | [`vyzorix-cli` releases](https://github.com/Vyzorix/vyzorix-cli/releases) |
| Manifest spec | `v0.2.0` | [`vyzorix-spec`](https://github.com/Vyzorix/vyzorix-spec) |
| Server | `app-v0.1.0` | [`vyzorix-server` releases](https://github.com/Vyzorix/vyzorix-server/releases) |
| Builder | tracks `main` | [`vyzorix-builder`](https://github.com/Vyzorix/vyzorix-builder) |
| Android agent | tagged builds | [`vyzorix-android`](https://github.com/Vyzorix/vyzorix-android) |

Check what you have:

```bash
vyzorix version
vyzorix-builder --version
```

The console shows the agent version a device reports under **Devices → (device) →
Overview** and across the organization under **Updates → Overview**.

## v0.1.0 — the first developer release

The first tagged release of the server, CLI, manifest spec, ARM64 builder and Android
agent.

### Highlights

- **A single-binary Go server** with REST, GraphQL and WebSocket APIs, SQLite by
  default and Turso as an optional backend.
- **`vyzorix` deploy CLI** for login, build, deploy, secrets and shell.
- **ARM64 artifact builder** that cross-compiles, resolves the glibc floor, publishes a
  digest-pinned artifact and records its provenance.
- **`vyzorix.toml` manifest spec** shared by the CLI, builder and server.
- **Android agent** with enrolment, signed commands, telemetry and a Debian container.
- **Organization-scoped access control** with roles, resource grants, temporary
  elevations and an access audit.

### Added

- Device enrolment through the inbox approval and pairing-code flows.
- Per-device command signing, confirmation tokens, MFA and step-up.
- Telemetry, device logs, alert rules, silences, notification policies, escalation and
  on-call.
- Contact points for email, webhook, Slack, PagerDuty and Opsgenie.
- Deploy pipeline: manifest → CLI → ARM64 builder → artifact → rollout.
- Provisioning from GitHub, GitLab and generic git.
- Deployment guides for Docker Compose, Render and bare metal.

### Security

- Commands are verified on the device before execution.
- Sessions use encrypted cookies, MFA (TOTP, backup codes, passkeys) and step-up.
- API keys and service-account tokens carry `action:scope` permissions.
- Secrets are write-only and encrypted to the device.

## Console status

Most console screens are live: devices, telemetry, updates (including the Assets
release console), alerts, logs, permissions, users, service accounts, provisioning, API
keys, profile and security.

Three screens are still being built:

- **Home** — the console landing dashboard.
- **Apps** — the organization-wide app catalogue, deployed apps and exposure.
- **Terminal** — the in-browser terminal. The terminal itself works through the API and
  the on-device CLI.

## Known limitations

- The REST and GraphQL surface may change before v1.0; pin a tag if you build against it.
- SQLite is the supported single-node backend; use Turso for a managed multi-instance
  setup.
- A `proot` container is a personal lab, not production infrastructure.
- The server repository becomes private after launch; clone or fork it while it is
  public.

## Release process

Each repository tags its own releases and publishes notes on its GitHub releases page.
The deploy CLI and builder are static binaries; the server is a Go binary plus the
console. The Android agent ships as a sideload APK.

## Related

- [The Vyzorix CLIs](cli.md) — install and commands.
- [The builder](builder.md) — install and runtimes.
- [The Android service](android.md) — install the agent.
