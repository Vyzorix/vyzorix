# Updates and OTA

The agent is an app, and it is updated like one. The server tracks releases, pushes an
update to a device or an organization, and records what happened.

## Versions

Every agent release is a version with notes and compatibility information. The
**Updates → Versions** tab lists them, and the **Changelog** tab shows what changed
between two versions.

A device reports the version it is running, so the overview can show how far the estate
has drifted from the current release.

## Push an update

A push targets a device or an organization. It moves through states:

| State | Meaning |
|:--|:--|
| **Queued** | Accepted, not delivered yet. |
| **In progress** | Delivered, waiting for the device to install. |
| **Completed** | The device reports the new version. |
| **Failed** | The device reported a failure, with the reason. |

Only one push is active at a time for a target. Starting a second one is refused until
the first finishes or is cancelled.

## Compatibility

A version declares what it can run on. A push to an incompatible device is refused, with
the reason in the response, rather than installed and failing later.

## What the device does

1. Receives the push over its connection, or wakes for it.
2. Downloads the release.
3. Verifies it before installing.
4. Installs and restarts the agent.
5. Reports the new version, or the failure.

## Rollout notes

- Push to one device first, confirm it reports the new version, then push to the
  organization.
- A failed push leaves the device on its previous version.
- The push history keeps the per-device outcome, so a partial rollout is visible.

## Related

- [The Android service](android.md) — installing the agent in the first place.
- [Using the console](console.md) — the Updates tabs.
