# The server

The Vyzorix server is the control plane you run. It registers devices, dispatches
signed commands, collects telemetry, raises alerts, serves OTA updates, and compiles
and signs deploys. It exposes a REST API, a GraphQL API and a WebSocket stream, and it
serves the web console.

It is one Go binary with SQLite, or Turso when you want a managed database. It is
designed to run on a small host behind a reverse proxy.

## Features

### Devices

- **Enrolment by approval.** A new device appears in an inbox; a member approves it,
  and the device receives its configuration over the connection it already holds.
- **Pairing-code enrolment.** A fresh device shows a short code; you type it into the
  console and the device is yours.
- **Tiers.** A device reports its capability class — unrooted, shell, or rooted — and
  the server uses it to cap what any session may do.
- **Groups, tags and thresholds.** Keep devices organised and keep per-device settings
  in one place.

### Terminal

Open a shell into a device from the console. The session is scoped to the person who
opened it: the server resolves their role, the device's tier, and any per-device grant,
and the device enforces the result. An empty resolution is a refusal, never a full
grant.

### Commands

Every command is signed per device and verified by the device before it acts. High-risk
actions additionally require a confirmation token, MFA, or a fresh step-up proof. A
command that is refused leaves no partial state behind.

### Telemetry and alerts

CPU, memory, battery, thermal, network, storage and per-app usage feed dashboards and
logs. Alert rules can be threshold-based or SLO-based, with silences,
acknowledgement, escalation policies, on-call schedules, and delivery to email,
webhook, Slack, PagerDuty or Opsgenie.

### Updates

The server tracks agent releases and pushes OTA updates to devices. A device reports
its version and status; a rollout can be scoped to a device or an organization.

### Deploy

The deploy plane validates a `vyzorix.toml` manifest, checks that the caller may deploy
to that device, compiles the manifest into a signed document, and stores the current
and last-good versions. Device-scoped deploy credentials let CI deploy without a user
session, and secrets travel over an encrypted channel.

See [Deploying an application](deploy.md).

### Provisioning

Install and update applications from a git repository — GitHub, GitLab, or any git
host — instead of opening a shell. A source tracks one branch on a schedule, and each
device's file declares what its container should run.

See [Provision from your own git repository](provisioning.md).

### Accounts and access

Organizations, roles, invitation-only membership, resource-level grants, temporary
elevations, API keys, service accounts, and a full access audit.

See [Accounts and sharing](accounts.md).

## The console

The web console is the browser front end for the same API: devices, terminal,
telemetry, alerts, deploys, updates, members, API keys and settings. It is available
now.

## Capacity

The server is designed to hold up to **500,000 concurrent WebSocket connections**.
That is a supported ceiling, not a fixed connection cap: the process accepts connections
up to 70% of the machine's open-file limit, and RAM and CPU are the real limits. Set
`WS_MAX_CONNECTIONS=0` to use the machine-derived value.

### Verified

On a **16 GB RAM / 4 vCPU** VM with 10 shards, one Go process:

- **99,982 concurrent WebSocket connections** (peak; 200,080 goroutines)
- **100,000 telemetry frames persisted, 0 drops** (one frame per device)
- **5.7 GB RSS**, about **50% CPU**
- `net.core.somaxconn` was 1024 in that environment; the API warns at startup when it
  is below 4096.

The 100k run used five load-generator processes on separate loopback source addresses,
because one source IP has only about 28k ephemeral ports. That is a load-generator
limit, not a server limit.

### Recommended for 500,000 connections

- **RAM: 64 GB.** At roughly 55–64 KB per connection, 500k connections are 28–32 GB,
  leaving headroom for the Go heap, database pools and page cache.
- **CPU: 32 vCPU.** 100k used about two of four cores; 500k is about five times the
  accept/handshake, telemetry-batch, JSON and rollup work.
- **Open files: 1,048,576.** Set `LimitNOFILE=1048576`; the process raises its soft
  limit to the hard limit at startup.
- **Kernel:** `net.core.somaxconn=65535` and `net.ipv4.tcp_max_syn_backlog=65535` so a
  connection burst is not refused by the listen backlog.
- **Database:** 10 Turso shards (DB0 control plus nine telemetry) or local NVMe SQLite.
  Set `DB_MAX_OPEN_CONNS_PER_SHARD` to the Turso plan's connection budget divided by 10.
- **Network:** 1 Gbps or better, behind a reverse proxy that forwards WebSocket upgrades.
- **Telemetry:** the 100k run persisted one frame per device. A 500k-device fleet at a
  10s cadence is 50k samples/s; add shards or widen the cadence before the connection
  ceiling is reached.

A single VM remains a single point of failure. This capacity target does not add
high availability.

## The API

| Surface | Use it for |
|:--|:--|
| **REST** | Everything the console and the CLI do. |
| **GraphQL** | Read-heavy dashboards and clients that want one round trip. |
| **WebSocket** | Device connections, terminal streams, and live console updates. |

Every error response carries a machine-readable `code`, a human-readable message, a
`trace_id` that matches the `X-Trace-ID` response header, and a `docs_url` that points
at the page for that code. See [Error codes](errors.md).

Machine clients authenticate with a service account token and can reach the API from
any machine. See [API access from any machine](api-access.md).

## Running it

See [Self-hosting](self-hosting.md) for requirements, configuration and first-run
steps.
