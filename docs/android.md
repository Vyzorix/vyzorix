# The Android service

The Vyzorix agent is a headless Android app. It runs a Debian userspace inside
`proot`, keeps one connection to your server, and exposes a terminal, the device's own
APIs and an app runtime.

This page covers installing it and bringing a device online. For day-to-day use, see
[Using a device](android-usage.md).

## Requirements

| Requirement | Detail |
|:--|:--|
| Android | 8.0 (API 26) or newer |
| Root | Not required. A rooted phone unlocks the optional third tier. |
| Install | Sideload only. The app targets API 28 because newer Android versions block executing binaries from app storage. |
| Network | The phone needs to reach your server over HTTPS. |
| Storage | The Debian userspace needs about 145 MB. With Docker and gVisor the container tier can take 900 MB or more, which Android counts as the app's data. |

## Install

1. Download the latest agent APK from the device repository's releases, or push it from
   **Assets** in the console if the device is already enrolled.
2. Allow installation from your browser or file manager, and open the APK.
3. Launch the app once. It starts its foreground service and shows a notification.
4. Grant the permissions it asks for:
   - **Notifications** — required for the foreground service.
   - **Battery optimisation exemption** — strongly recommended, so Android does not
     stop the container when the screen is off.
   - **Usage access** and **accessibility** — optional, only for the features that use
     them (per-app usage and some device actions).
5. Keep the app installed and running. There is no launcher UI to speak of; the
   server is the interface.

## Bring the device online

A fresh device has no identity. It generates a keypair and shows a short pairing code
in its notification.

1. Open the console's device inbox.
2. Choose **Add device** and type the pairing code.
3. Confirm the device is yours and pick the organization.
4. The device receives its configuration over the connection it already holds and
   starts running.

No secret crosses the wire: the pairing code is a rendezvous, and the device proves
possession of its key by signature.

## Tiers

A device reports a capability class. The server uses it to cap what any session may do.

| Tier | Meaning |
|:--|:--|
| **1 — unrooted** | The app and its container only. |
| **2 — shell** | Wireless debugging is paired, so a shell is available. |
| **3 — rooted** | Root is available. Optional, and never assumed. |

A device self-reports its tier. The server never raises the cap on that report.

## Keeping it alive

- Leave the foreground-service notification in place. Android uses it to keep the
  process alive.
- Exempt the app from battery optimisation.
- On aggressive vendor builds, also disable "pause app activity if unused" and allow
  autostart.
- The container survives a dropped connection; the terminal uses `tmux` and
  reattaches.

## Updates

The server tracks agent releases and can push an OTA update. A device reports its
version and update status, and a rollout can be scoped to one device or an
organization.

The **Assets** tab in the console is where everything your estate runs is published:
the agent app itself, the Debian userspace, the on-device CLI, the wireless-debugging
client, Docker, gVisor and the builder. It shows what a device has and installs a piece
on it. See [Assets and installs](assets.md).

## What the agent does not do

- It does not decide what to run. It verifies a signed document and reports back.
- It does not expose the phone to the internet by itself. The one outbound connection
  is to your server.
- It does not require root, and it does not hide what it does: every privileged action
  is visible in the console and the audit trail.
