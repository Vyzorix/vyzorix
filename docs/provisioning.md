# Provision from your own git repository

Provisioning installs and updates applications inside a device's container from a git
repository you already control. Instead of opening a shell and copying files in, you
describe each device's apps in a file, and Vyzorix applies it.

It works with **GitHub**, **GitLab**, and any **generic git** host reachable over HTTPS
or SSH. The repository stays yours; Vyzorix reads one branch of it on a schedule.

## The idea in one paragraph

A **connection** is a stored git credential for one host. A **source** is one branch of
one repository, read on a schedule. A **resource** is one file in that branch, for one
device. The file declares the apps that device's container should run. Vyzorix previews
the change, installs it, and tells you when a device no longer matches.

## What the repository looks like

```text
devices/
  living-room/
    vyzorix.toml      # the apps the living-room container should run
  workshop/
    vyzorix.toml
```

The folder name is the device id. Each device file is one resource, and each `[[app]]`
block inside it is one application.

> **Provisioning installs artifacts; it does not compile them.** Build the app for the
> device's architecture first with [`vyzorix-builder`](builder.md), then reference the
> published artifact by URL and `sha256` in the device file.

## Set it up in four steps

### 1. Add a connection

In the console, open **Provisioning → Connections** and add one:

| Field | What it is |
|:--|:--|
| **Name** | A label you recognise, such as `GitHub — platform team`. |
| **Provider** | GitHub, GitLab, or Generic git. |
| **Host** | Where the provider lives, such as `github.com` or `gitlab.com`. |
| **Token** | A token that can read the repository. It is write-only: saved once and never shown again. |

Vyzorix checks that it can reach the host and authenticate before you rely on it. A
failed check is shown with the reason so you can fix the token.

Reading is all an install needs. **Write access** is off by default; turn it on only if
you intend to edit device files from the console.

### 2. Add a source

Open **Provisioning → Sources** and add one branch:

| Field | What it is |
|:--|:--|
| **URL** | The git URL, over HTTPS or SSH. Do not put a password in the URL. |
| **Branch** | The one branch this source tracks. |
| **Path** | A subfolder to read, or `/` for the whole repository. |
| **Credential** | The connection from step 1. |
| **Sync interval** | How often to check for changes. The minimum is 60 seconds. |

One branch per source. Tracking a second branch means adding a second source, which
keeps "last synced" unambiguous.

### 3. Preview

Before the first sync, ask what a sync would change. The preview reads the repository,
compares it to what is already installed, and reports the result without touching a
device or a container.

Each file comes back as an install, an update, a skip, or a failure with the reason.

### 4. Sync and watch for drift

Run a sync, or let the schedule run it. Every sync produces a job with one row per file,
so a single broken file fails on its own and the rest still go ahead.

Each resource then shows a state:

| State | What it means |
|:--|:--|
| **Applied** | The device is running the applications at the version this source signed. |
| **Awaiting device** | The install is signed and stored; the device has not confirmed it yet. |
| **Drifted** | Something changed the device after this source installed it. |
| **Missing** | The file was removed from the repository. The apps keep running; nothing is wiped. |
| **Failed** | The last install failed, and the reason is shown. |

Drift is the state to watch: it means the container no longer matches your repository.
Vyzorix shows it rather than silently correcting it, so you decide which side should
change.

## Permissions

| Permission | What it allows |
|:--|:--|
| `provisioning.read` | View connections, sources, resources, jobs and history. |
| `provisioning.write` | Create, edit and delete them, and run syncs. |
| `device.deploy` | The capability that lets an install reach a device's container. |

Both provisioning permissions are granted to admins by default, because a source can
install applications on any device in the organization. A stored token is never returned
to any caller.

## Webhooks (optional)

If your git host can reach your Vyzorix instance, a push can trigger a sync immediately.
Give the source a webhook secret; the provider signs each push with it, and Vyzorix
verifies the signature before doing anything. If your instance is behind a firewall,
leave webhooks off — the schedule still works.

## Secrets

A device file names the secrets an app needs; it never contains their values. Set each
value separately in the console. Vyzorix encrypts it to the device's key, and the device
fetches it only if its current configuration names that key.

## Full reference

The device file is the same manifest a CLI deploy uses:
[The `vyzorix.toml` manifest](manifest.md). For the CLI path, see
[Deploying an application](deploy.md).
