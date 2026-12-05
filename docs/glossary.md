# Glossary

The words this platform uses, in plain language.

## The system

**Vyzorix** — The platform: a Debian userspace on an Android phone, reachable from
anywhere, with a console, a terminal and application deployment.

**Agent** — The app on the phone. It runs the container and holds the connection to the
server.

**Server** — The control plane you run: API, console, telemetry, alerts and deploy
signing.

**Console** — The web interface at `/app`.

**Estate** — The set of devices one organization owns. In practice, one to five phones.

## Devices

**Device** — One Android phone enrolled in an organization.

**Tier** — A device's capability class: unrooted, shell (wireless debugging), or rooted.
The server uses it to cap what a session may do.

**Container** — The Debian userspace on the phone, running under `proot`.

**proot** — A userspace `chroot` that presents a root filesystem and fakes userspace
root. It adds no kernel isolation.

**Rootfs** — The extracted Debian tree the container runs from.

**Overlay** — The writable part of the container that survives a rootfs replacement.

**Terminal** — A shell inside the container, streamed from the browser or the API and
kept alive in `tmux`.

**Bridge** — The phone-side service that lets the container call Android APIs.

**android-bin** — The container-side client for the bridge: one binary, one name per API.

**App** — An application installed in a device's container, under `/home/apps/<name>`.

**Supervisor** — The process inside the container that starts apps and restarts them.

## Build and deploy

**Manifest** — `vyzorix.toml`: what should run on one device.

**Build recipe** — `vyzorix.build.toml`: how to compile a project into an artifact.

**Artifact** — A digest-pinned tarball an app is built from.

**Deploy** — Validate, sign, deliver and apply a manifest to one device.

**Deploy credential** — A device-scoped token that lets CI deploy without a person.

**Secret** — A value delivered to an app encrypted to the device, never stored in the
manifest.

**Provisioning** — Installing apps from a git repository instead of the CLI.

**Connection** — A stored git credential for one host.

**Source** — One branch of one repository, read on a schedule.

**Resource** — One device file in a source: the apps one device should run.

## People and access

**Organization** — The tenant that owns devices, keys and telemetry.

**Member** — A person who accepted an invitation to an organization.

**Role** — A member's default permission level: `viewer`, `operator`, `admin` or
`super_admin`.

**Grant** — A permission that widens a role for one resource and scope.

**Elevation** — A temporary raise of a role, with a reason and an expiry.

**API key** — A personal bearer credential with an `action:scope` permission.

**Service account** — A non-human identity with its own rotatable tokens.

## Observability

**Telemetry** — The health samples a device reports.

**Alert rule** — A threshold or SLO condition that opens an alert instance.

**Contact point** — A destination for a notification: email, webhook, Slack, PagerDuty
or Opsgenie.

**Escalation policy** — Who is told, in what order, and after how long.

**On-call schedule** — Which person is current for a rotation.

**Annotation** — A marker on the timeline for a deploy, change or incident.

**OTA** — An over-the-air update of the agent app.

**Error code** — The stable string in an API error response.

**docs_url** — The link in an error response to the page for that code.

**Trace ID** — The correlation ID on a response, its logs and its audit entry.
