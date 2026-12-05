# What Vyzorix is

Vyzorix turns an Android phone you already own into a personal Linux server you can
reach from anywhere. The phone runs a small Debian userspace, a headless agent holds
one connection to a server you run, and that server gives you a terminal, a live view
of the device, and a way to deploy your own applications to it.

It is built for **one to five devices** — an old handset in a drawer, a spare phone, a
couple of test units — not for large estates and not for company-owned phones.

## What you get

- **A real Linux shell on the phone.** A Debian userspace under `proot`, reachable from
  any browser, with `tmux` so a dropped connection does not kill your work.
- **Your own applications.** Deploy a binary, a static site, or a container through a
  manifest; the device verifies and installs it atomically.
- **The phone's own APIs as commands.** Camera, battery, Wi-Fi, sensors and more, from
  inside the container, through the on-device `vyzorix` CLI.
- **Telemetry and alerts.** CPU, memory, battery, thermal, network and storage, with
  alert rules, silences, escalation and on-call routing.
- **Sharing with permissions.** Invite another person, give them only what they need
  on one device, and revoke it at any time.
- **No vendor cloud.** The server, the console, the CLI and the builder are yours.

## What it is not

- **Not an IT management tool.** Vyzorix does not manage company phones, enforce
  policy, or lock a handset down. It gives you a Linux box on hardware you already have.
- **Not production infrastructure.** The container is a `proot` userspace inside an
  app. It does not have the isolation, the resource guarantees, or the availability of
  a real server or VM. Treat it as a personal lab, a home server, or a place to run
  side projects.
- **Not a device farm.** There is no bulk orchestration across many devices. One
  manifest targets one device, by design.

## The pieces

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

| Piece | What it is |
|:--|:--|
| **Server** | The control plane you run: API, console, telemetry, alerts, deploy signing. |
| **Android agent** | The app on the phone: the Debian container, the terminal and the device APIs. |
| **Deploy CLI** | `vyzorix` on your machine: login, build, deploy, secrets. |
| **On-device CLI** | `vyzorix` inside the container: the phone's APIs as commands. |
| **Builder** | Turns a project into a digest-pinned artifact the device can fetch. |
| **Spec** | The shared `vyzorix.toml` schema, so the CLI and server cannot drift. |

## How a change reaches a phone

1. The builder compiles your project into an **ARM64 artifact** and publishes it.
2. You write a `vyzorix.toml` that names that artifact and says what should run on one
   device.
3. The CLI validates it against your server's schema and uploads it.
4. The server checks that you may deploy to that device, compiles the manifest, signs
   it, and keeps the previous version.
5. The device verifies the signature offline, fetches the artifacts it names, checks
   each digest, and installs them atomically.
6. If anything fails, nothing changes.

The phone can be offline for days and still behave correctly, because the authority to
run something travels with the signed document rather than being re-checked against a
server the phone may not be able to reach.

## Status

The server, the deploy CLI, the ARM64 builder and the Android agent are available now.
The web console launches in **January 2027**. Until then, the REST API and the CLI are
the supported surfaces.
