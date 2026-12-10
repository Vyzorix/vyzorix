# The terminal

A terminal is a shell inside the device's container — the same filesystem the **Files**
tab browses, and the same shell the on-device `vyzorix` CLI runs in. This page explains
the CLI, the toolbar, the keyboard, recordings and the container filesystem, so a first
session is not a guess.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-overview.svg" alt="" aria-hidden="true" width="140" height="140" />

The terminal is the most direct way to work on a device. It is **scoped**: you see and
can call only what your role and the device tier allow.

## What is the Vyzorix CLI?

`vyzorix` is the device-side CLI. It runs **inside the container**, not on your laptop,
and it is not the deploy CLI. It lists the phone's APIs as commands and prints JSON, so
it works from a shell and from a script.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-cli.svg" alt="" aria-hidden="true" width="140" height="140" />

```bash
vyzorix                 # who you are, and the commands you may run
vyzorix whoami          # identity, role, organization, expiry
vyzorix battery         # one call — JSON out, non-zero exit on failure
vyzorix help <command>  # a command's own help
```

- **Scoped.** Run it bare and it shows only the commands your session may call. The
  rest are dimmed, so you can see what exists and what is out of scope.
- **JSON out.** Every command prints JSON and exits non-zero on failure.
- **No shell.** Each command is an API call, not a shell wrapper.

The same binary is also reachable under the raw wire name (`android-bin <api>`). The
human command is shorter and is what the CLI shows.

## Getting started

1. Pick a device, then open the **Session** tab.
2. Wait for the prompt (`root@localhost:~#`). The shell is inside the container.
3. Type `vyzorix` and press Enter. You get your identity and the commands you may run.
4. Try one command, such as `vyzorix battery`, and read the JSON.
5. Ask for help with `vyzorix help <command>`; `vyzorix help wdbg shell` explains a
   subcommand.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-getting-started.svg" alt="" aria-hidden="true" width="140" height="140" />

A session survives a dropped browser connection: the shell keeps running on the device
and the terminal reattaches when the socket returns. Close a session you are done with;
it holds a shell and a slot.

## Command formats

A command is a short name, and some commands have subcommands:

```text
vyzorix <command> [subcommand] [key=value ...]
```

```bash
vyzorix bt state
vyzorix wdbg shell
vyzorix wruntime set runtime=runsc docker=true
vyzorix memory_info     # a raw wire API name also works
```

The bare `vyzorix` list groups commands and shows their subcommands, for example
`bt state|ctrl`. A command that only exists with a subcommand prints the formats when
you run it bare:

```text
$ vyzorix bt
vyzorix: bt needs a subcommand: state | ctrl
```

## The toolbar

Each session has its own toolbar. These are the controls, left to right:

<img class="art-inline" src="/documentation/assets/illustrations/terminal-toolbar.svg" alt="" aria-hidden="true" width="140" height="140" />

| Control | What it does |
|:--|:--|
| **Find** | Search the scrollback. Previous and Next jump between matches. |
| **Copy** | Copy the selection, or the whole buffer when nothing is selected. |
| **Clear** | Clear the visible buffer. The shell keeps running. |
| **Session expiry** | Change the session's lifetime, up to the server cap. |
| **Details** | Device, user, role, session id, size, recording and expiry. |
| **Text size** | Drag to resize terminal text; the size is remembered per browser. |
| **Wireless ADB** | Provision or disable the tier-2 `adb shell`. |
| **On-screen keys** | Show the touch keybar for devices without a physical keyboard. |
| **Full screen** | Fill the viewport. Esc leaves full screen. |

## Keyboard and on-screen keys

| Key | What it does |
|:--|:--|
| **Shift + PageUp / PageDown** | Scroll one page through the scrollback. |
| **Ctrl + Shift + Home / End** | Jump to the top or bottom of the scrollback. |
| **Esc · Tab · Ctrl · Alt · arrows · ^C · Enter** | On-screen keybar. Ctrl and Alt modify the next key you press. |

<img class="art-inline" src="/documentation/assets/illustrations/terminal-keys.svg" alt="" aria-hidden="true" width="140" height="140" />

The keybar docks above the soft keyboard on touch devices. The terminal icon in the
toolbar shows or hides it.

## Session recording

Recording is **opt-in per session**. The server writes a cast file of the terminal
output, so a session can be replayed and reviewed later. It records what the user
actually saw, not the device's raw stream.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-recording.svg" alt="" aria-hidden="true" width="140" height="140" />

- Recording is a session option when the deployment has a recording directory.
- The **Recordings** tab lists sessions you may access. The owner and permitted roles
  can review them.
- Treat a recording as sensitive: anything printed in the shell is captured, including
  pasted secrets.

## The container filesystem

The **Files** tab browses the same tree the shell sees. Upload, download, rename, delete
and preview files; archives can be extracted in place. Changes happen inside the
container, so the shell sees them immediately.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-files.svg" alt="" aria-hidden="true" width="140" height="140" />

- Delete and rename are destructive. When your organization enables destructive
  confirmation, they ask for a passkey or MFA code before the change.
- The container's `/usr/local` holds the Vyzorix CLI and the app tools. App storage
  survives a rootfs replacement.
- Previews are read-only. Use the shell for anything the browser cannot render.

## Wireless ADB (tier 2)

The wireless-debugging shell gives the container an `adb shell` as **uid 2000**. It
reaches `pm`, `am`, `dumpsys` and the full logcat, but not `/data` or root. Root stays
tier 3.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-adb.svg" alt="" aria-hidden="true" width="140" height="140" />

```bash
vyzorix wdbg set enabled=true code=123456   # pair once
vyzorix wdbg shell                         # state and serial
vyzorix wdbg set enabled=false             # switch it off
```

Read the 6-digit code from **Developer options → Wireless debugging → “Pair device with
pairing code”**. The toolbar's smartphone icon opens the same flow.

## Docker in the container

Docker runs **inside the container**, not on the phone. Turning it on downloads gVisor
and the engine on demand; the provisioning step is reported while it runs.

<img class="art-inline" src="/documentation/assets/illustrations/terminal-docker.svg" alt="" aria-hidden="true" width="140" height="140" />

```bash
vyzorix wruntime set runtime=runsc docker=true
vyzorix wruntime        # poll until provisioning.state is ready
```

Open a new session after it is ready; an already-open shell keeps the runtime it started
with.

## Safety and scope

<img class="art-inline" src="/documentation/assets/illustrations/terminal-security.svg" alt="" aria-hidden="true" width="140" height="140" />

- Commands are scoped by your role and the device tier. The CLI dims what you cannot
  call, and the bridge refuses it too.
- Critical commands and enabled destructive actions may require a confirmation or a
  second factor.
- The shell runs inside the container; it is not a root shell on the phone.
- Do not paste secrets into a session, especially a recorded one. Close sessions you are
  done with.

## Troubleshooting

| What you see | What to do |
|:--|:--|
| **Device offline** | Reconnect the device. The terminal reconnects and reattaches the shell. |
| **Session detached** | The shell outlived the socket. Reattach from **Sessions**, or open a new session. |
| **not in your scope** | Your role does not include that API. Ask an organization administrator. |
| **unknown user** | The shell has no session identity (an old reattach). Open a new session. |
| **no such command** | The list shows the formats. Use the subcommand form, such as `bt state`. |

<img class="art-inline" src="/documentation/assets/illustrations/error-offline.svg" alt="" aria-hidden="true" width="140" height="140" />

## Further reading

- [The on-device CLI](device-cli.md) — the full command index.
- [The Debian container](container.md) — the userspace and the runtime tiers.
- [Using a device](android-usage.md) — terminal, apps, Docker, USB and telemetry.
- [Account security](security.md) — MFA, passkeys and step-up.
