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

## The terminal

A terminal is a PTY on the device wrapped in a Debian login shell and streamed to the
browser. It runs inside `tmux`, so a dropped connection leaves the session alive and a
reconnect reattaches to it.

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
