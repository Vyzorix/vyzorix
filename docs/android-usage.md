# Using a device

Once a phone is online, the console is the interface. This page covers what you can do
with it day to day.

## The terminal

Open a device and choose **Terminal**. The session is a shell inside the Debian
container, running under `tmux`, so a dropped connection does not kill your work:
reconnect and reattach.

A terminal is **scoped to the person who opened it**. The server resolves their role,
the device's tier and any per-device grant, and sends the result with the session. The
device enforces it, and the CLI shows it. If the resolution is empty, the session is
refused.

## The on-device CLI

Inside the container, `vyzorix` is the front door to the phone's own APIs:

```bash
vyzorix                 # who you are, and the commands you may run
vyzorix whoami          # identity, role, organization, expiry
vyzorix battery         # one call — JSON out, non-zero on failure
vyzorix camera --help   # a command's own help
```

Run it bare and it groups the commands by area — Hardware, Connectivity, Telephony,
Apps, Device, System — and shows only the ones your session may call. The rest are
dimmed, so you can see what exists and what is out of scope.

Every command prints JSON and exits non-zero on failure, so it works from a shell and
from a script.

## Applications

Apps live in `/home/apps/<name>` and are managed by the container's supervisor and the
`app-*` commands:

```bash
app-list                 # what is installed, and what is running
app-start dashboard      # start one now
app-create myapp         # scaffold a new app folder
```

A deploy creates or updates the app for you. The supervisor restarts an app that
exits, and `autostart` brings it up with the container.

## Docker

Docker is not bundled. The device downloads the runtime and the engine on demand and
installs them into the container. You can also install Docker and gVisor from **Assets** in the console; see
[Assets and installs](assets.md). Docker is not small: the full container tier can take
900 MB or more once extracted, which Android counts as the app's data. Check free space
first. From the device CLI:

```bash
# 1. Ask for the runsc runtime with Docker. Docker needs runsc.
vyzorix wruntime set runtime=runsc docker=true

# 2. Poll the provisioning state.
vyzorix wruntime
# {"state":"ready","step":"ready","done":["rootfs","runsc","docker","settings"],...}
```

When `state` is `ready`, open a new terminal — a shell that is already open keeps the
runtime it started with — and use `docker` as usual:

```bash
docker ps
docker run --rm --network=host busybox echo ok
```

Turn it off with `vyzorix wruntime set docker=false`. A debug build with no release URL
or checksums reports `provisioningSupported: false` and cannot fetch the assets.

## Wireless debugging (tier 2)

The second tier is the device's own `adb shell`, reached over Wireless debugging. It is
not root: it runs as uid 2000, which reaches `pm`, `am`, `dumpsys` and logcat, but not
`/data` or the app's private tree.

1. On the phone, enable **Developer options** and **Wireless debugging**.
2. Open **Pair device with pairing code** and read the six-digit code.
3. Start pairing from a terminal:

```bash
vyzorix wdbg set enabled=true code=123456

# The device finds the pairing and connect ports over mDNS, pairs, connects and
# verifies. Poll until ready:
vyzorix wdbg shell
# {"ready":true,"tier":2,"provisioning":{"state":"ready",...}}
```

If mDNS cannot find the phone, pass the pairing host explicitly:
`vyzorix wdbg set enabled=true code=123456 host=<ip>`.

Turn it off with `vyzorix wdbg set enabled=false`. The pairing key is kept, so a later
re-enable needs no code. Once ready, shell-level commands run through the device shell
instead of the app's own shell.

## USB

A phone can act as a USB host for devices attached to it. The bridge exposes the
attached hardware to the container:

```bash
vyzorix usb state           # what is attached, with ids and permission state
vyzorix usb attach <name>   # open a device and hold it for the container
vyzorix usb detach <name>   # release it
vyzorix usb desc <name>
vyzorix usb ctrl ...
vyzorix usb bulk ...
```

`usb attach` and the transfer calls are write operations; they need the appropriate
grant. A kernel driver may need to be detached before an interface can be claimed.

## Telemetry

The agent reports CPU, memory, battery, thermal, network, storage and per-app usage
without any setup. The console turns those samples into charts and feeds alert rules.
If a device stops reporting, the device page says when it was last seen.

## Sharing

To let someone else use the device, invite them to the organization and scope their
access — see [Accounts and sharing](accounts.md). They see only what their role and
grants allow, and you can revoke access without re-enrolling the phone.

## Troubleshooting

| Symptom | Check |
|:--|:--|
| The device shows offline | The foreground-service notification is still present, and the phone has network. |
| The container stops overnight | Battery optimisation is off for the app, and "pause app activity if unused" is disabled. |
| The terminal disconnects | Reconnect; the shell is in `tmux` and reattaches. |
| Docker is missing | Run `vyzorix wruntime set runtime=runsc docker=true` and poll `vyzorix wruntime` until `ready`. |
| Wireless debugging will not pair | Enable Developer options → Wireless debugging, read a fresh code, and pass it with `vyzorix wdbg set enabled=true code=…` (add `host=` if mDNS fails). |
| A command is refused | The session's role or grant does not include it; the CLI dims what is out of scope. |
