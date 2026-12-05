# Using the console

The console is the browser front end for your server. It is served at `/app` and talks
to the same API as the CLI. This page walks the navigation and what each screen is for.

> **Status:** most screens are live. The console **Home**, the standalone **Apps**
> screen and the **Terminal** screen are not available yet; they are called out below.
> The terminal itself works through the API and the on-device CLI — see
> [API access from any machine](api-access.md).

## Sign in

Open `https://your-server/app`. You can sign in with a password, with Google or GitHub
if the server has OAuth configured, or with a passkey. If your organization requires
MFA, you are sent to enrolment before the console opens.

What you see is decided by your role and grants. A screen you cannot use is hidden, not
shown and then refused.

## The navigation

The sidebar has four sections:

| Section | Screens |
|:--|:--|
| **Devices** | Home, Devices, Apps, Telemetry |
| **Operations** | Updates, Alerts, Logs, Terminal |
| **Administration** | Provisioning, Permissions, Users and access, Authentication |
| **Developer** | API keys |

Profile and organization settings sit behind your avatar and the settings icon.

## Devices

The device list shows every device in the organization, its status, and when it was last
seen. Filter by status, group or tag, and open a device for its detail.

A device has up to eight tabs, each shown only if you hold the matching permission:

| Tab | What it shows |
|:--|:--|
| **Overview** | Identity, tier, version, connection state and the last command. |
| **Commands** | Send a command and read the result of previous ones. |
| **Logs** | The device's own log stream. |
| **Metrics** | CPU, memory, battery, thermal, network and storage samples. |
| **Telemetry** | The full telemetry history for this device. |
| **Diagnostics** | Private device data, visible to the owner only. |
| **Apps** | The applications installed in this device's container. |
| **Settings** | Name, group, tags and thresholds for this device. |

Deregistered devices have their own list, so a removed device does not disappear without
a trace.

## Telemetry

The organization view aggregates the latest sample from every device: health, load,
battery and storage, with the devices that need attention first. Open a device to see its
history. See [Telemetry](telemetry.md).

## Updates

Four tabs:

| Tab | What it shows |
|:--|:--|
| **Overview** | The current agent version across the organization. |
| **Versions** | Every known release, its notes and compatibility. |
| **Pushes** | A rollout in progress or completed, and its per-device status. |
| **Changelog** | What changed between versions. |

See [Updates and OTA](updates.md).

## Alerts

| Tab | What it shows |
|:--|:--|
| **Overview** | What is firing now, and the health of the alerting setup. |
| **Rules** | Threshold and SLO rules, their labels and severity. |
| **Active** | Firing instances, with acknowledge and silence. |
| **History** | Resolved and past instances. |
| **Contact points** | Where a notification can go. |
| **Routing** | Which rule goes to which contact point. |
| **On-call** | Who is on call, and the escalation order. |

The last three tabs need the matching settings or alert permission. See
[Alerting](alerting.md).

## Logs

**Entries** is the searchable log stream; **Volume** charts log volume over time so a
noisy device or app is obvious.

## Permissions

The members screen lists everyone in the organization with their role and status. From
here an admin invites a member, changes a role, adds a per-device grant, starts a
temporary elevation, and removes a member. See [Accounts and sharing](accounts.md).

## Administration

| Screen | What it is for |
|:--|:--|
| **Provisioning** | Git connections, sources, resources, activity, scheduler and guides. See [Provision from git](provisioning.md). |
| **Users** | Organization members, their status and their account actions. |
| **Service accounts** | Non-human identities and their tokens. See [API access](api-access.md). |
| **Instance admins** | The people who administer the whole server, not one organization. |
| **Authentication** | Sign-in policy for the organization, including whether MFA is required. |
| **Default preferences** | The defaults a new member inherits: theme, time zone, date format, week start. |
| **Settings** | Organization preferences, capabilities, membership policy, retention and notifications. |

## Developer

**API keys** has two tabs: **Keys**, where you create, rotate and revoke personal keys,
and **Usage**, where you see requests against the monthly quota. See
[Personal API keys](api-keys.md).

## Profile

Your profile has four tabs:

| Tab | What it shows |
|:--|:--|
| **Profile** | Your name, email, avatar and organization membership. |
| **Preferences** | Theme, time zone, date format and week start. |
| **Notifications** | Your own email, Slack and PagerDuty destinations. |
| **Security** | Password, MFA, passkeys, sessions, known browsers and recent activity. |

See [Account security](security.md).

## Notifications

The notifications screen lists device events you asked to be told about, and lets you
choose which devices and which events reach you. Per-user delivery channels live under
**Profile → Notifications**.

## Not yet available

Three screens are still being built:

- **Home** — the console landing dashboard.
- **Apps** — the standalone app catalogue, deployed apps and exposure view. The Apps
  tab on a device is available; the organization-wide screen is not.
- **Terminal** — the in-browser terminal. The terminal itself works: the server exposes
  the session endpoint, and the on-device CLI works inside the container. See
  [API access from any machine](api-access.md) and [Using a device](android-usage.md).
