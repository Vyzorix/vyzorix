# The Debian container

The phone runs a small Debian userspace under `proot`. It is a real filesystem and a
real shell, but it is not a virtual machine: `proot` presents a root filesystem and
fakes userspace root, without changing the real uid or adding kernel isolation.

That trade-off is the point. It runs on an unrooted phone, needs no kernel module, and
still gives you apt, a shell, and your own binaries.

## What is inside

```text
/home/apps/<name>/        one folder per deployed app
/usr/local/bin/vyzorix    the on-device CLI
/usr/local/bin/app-*      the app management commands
/opt/                     writable space for your own software
/etc/vyzorix/             configuration
```

The writable overlay (`/usr/local`, `/opt`, `/etc/vyzorix`) survives a rootfs
replacement, so upgrading the container does not erase your apps or configuration.

## Installing Docker from the console

The Docker engine and CLI are a release asset, not part of the core rootfs. Install them
from **Assets**:

1. Choose the device at the top of the page.
2. Filter to **Docker** and select **Push to device** on the Docker asset.
3. The device downloads it from the release, verifies its checksum, extracts it into the
   container and reports each stage. The card flips to **Installed**.
4. Switch the runtime on for the device (the Docker control on the device page) so the
   next terminal starts with it.

gVisor is installed the same way from the **gVisor** filter. The container
image itself is the **Rootfs** asset; a healthy copy is not downloaded again.

### Storage

Docker is not small. The Debian userspace is about 145 MB, the optional tooling tier
about 108 MB, and the Docker engine and gVisor add more. The full container tier can take
**900 MB or more** once extracted, before any images. Android counts that space as this
app's data, so the phone's storage screen shows the agent using a large amount. Check
free space first, and remove the container tier if you no longer need it.

See [Assets and installs](assets.md) for the full page.

## The terminal

A terminal is a PTY on the device wrapped in a Debian login shell and streamed to the
browser. Reattach through `tmux` is disabled on device: Android's SELinux policy denies
the tty-name lookup `tmux` needs, so enabling it produced a terminal that echoed keys and
answered nothing. A dropped connection therefore does not silently reattach; open a new
terminal. The code is gated rather than deleted, so the fix has somewhere to land.

## Android APIs from inside

The container reaches the phone through a local socket and a small client called
`android-bin`. One binary, one name per API:

```bash
android-bin battery
android-bin camera ...
```

`vyzorix` is the friendlier front door: it resolves the names, groups them, and shows
only what the session may call. The device's API catalogue is the authority — an API
absent from it is unreachable to every role.

## The app runtime

A supervisor inside the container starts apps, restarts them when they exit, and
exposes them through a small proxy. `apps.json` records what should run; the `app-*`
commands and a deploy both edit it.

An app is a folder under `/home/apps/<name>` with a command, optional environment,
optional secrets, and an optional port. `autostart` brings it up with the container.

## Limits

- **No kernel isolation.** A `proot` container is a userspace view, not a sandbox with
  its own kernel. Run code you trust.
- **No systemd.** The supervisor is the process manager; there is no init system.
- **One user.** The container is yours. It is not a multi-user host.
- **Phone hardware.** CPU, memory and storage are a phone's, and Android may reclaim
  them. The container is a personal lab, not a server with an SLA.
