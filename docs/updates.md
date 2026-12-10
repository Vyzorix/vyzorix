# Updates and OTA

The agent is an app, and it is updated like one. The server tracks agent releases,
offers an update to a device, and records what happened.

## Releases

Every agent release is a version with notes and compatibility information. The
**Assets** page lists what has been published, including each release's changelog.

A device reports the version it is running, so the console can show how far it has
drifted from the current release.

## The update flow

The server offers an update to a device. The device downloads it, checks the checksum,
installs it and restarts the agent, then reports the new version or the failure. A
failed update leaves the device on its previous version.

Only one update is active at a time for a device. A second is refused until the first
finishes or is cancelled.

## Compatibility

A version declares what it can run on. An update to an incompatible device is refused,
with the reason, rather than installed and failing later.

## App updates and other pieces

The **Assets** page is the release console for everything the estate runs — the agent
app, the Debian userspace, the CLI, the wireless-debugging client, Docker, gVisor and the
builder. An app update replaces the agent; the other pieces land in the container.

Both paths share the rule: the device downloads from the release, verifies the checksum,
and only then uses the bytes. The agent's own install still needs a tap.

See [Assets and installs](assets.md).

## Related

- [The Android service](android.md) — installing the agent in the first place.
- [Assets and installs](assets.md) — the release console and per-device state.
- [Using the console](console.md) — the Assets page.
