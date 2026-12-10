# Assets and installs

Vyzorix publishes every piece the phone runs as a release: the agent app, the Debian
userspace, the on-device CLI, the wireless-debugging client, Docker, gVisor and the
builder. The **Assets** page is where you read what is published, see what a device
already has, and install it.

Open **Assets** under **Operations**.

## What you see

Everything is grouped by release, newest first. Each card is one piece, with:

- the kind of piece it is, and the architecture it runs on;
- its size, and its checksum (click to copy);
- a status for the device you selected: **Installed**, **Installed: version**,
  **Not installed**, or **Installing…**;
- **Push to device**, **Download**, and the release's changelog.

Choose the device at the top with the searchable picker. The filters narrow by kind,
architecture and channel (stable or prerelease); the search box narrows by name. Each
card also says how many devices in your estate already have that piece and how many are
behind it, and the summary strip shows the versions the selected device has per kind.

## The kinds of piece

| Kind | What it is | What installing it does |
|:--|:--|:--|
| **App** | The Android agent | The phone asks you to confirm |
| **CLI** | The on-device commands | Adds them to the container |
| **ADB** | The wireless-debugging client | Adds it to the container |
| **Docker** | The Docker-compatible engine | Adds it to the container |
| **gVisor** | The sandboxed runtime | Adds it to the container |
| **Container tier** | The userspace plus the container engines | Replaces the container's runtime tier |
| **Rootfs** | The Debian userspace | Replaces the container's base system |
| **Builder** | The deploy builder | Adds it to the container |
| **Template** | A working example you can copy | Nothing is installed; use it as a starting point |
| **Manifest** | The version and checksum notes | Nothing is installed; reference only |

## Install a piece

1. Choose the device at the top.
2. Find the piece and select **Push to device**.
3. A confirmation sheet shows the target, the checksum, what the device has now, and a
   warning if the piece is built for a different architecture.
4. Confirm. The phone downloads it, checks it is the published copy, and installs it.
5. The card shows **Installing…** until the phone reports it is done, then
   **Installed**.

A large piece takes a while. You can follow it in the phone's notification, and pause
and resume it there. A paused download keeps what it has already fetched.

## Changelog and the device's copy

Each card has a **Changelog** button. It opens the release notes, plus a short summary:
what the device has now, what this release carries, and whether the checksum changes.

## Storage

Some pieces are large once unpacked, and the card shows the download size rather than
the space they take on the phone.

- The Debian userspace takes about 145 MB.
- The optional tooling tier takes about 108 MB.
- The Docker engine and gVisor add more.

The full container tier with Docker and gVisor can take **900 MB or more** before any
images. Android counts that space as this app's data, so the phone's storage screen shows
the agent using a large amount. Check free space before you push, and remove the
container tier if you no longer need it.

## Why it is safe

- **The phone checks the copy.** Every piece has a checksum, and the phone refuses
  anything that does not match.
- **The phone downloads it itself.** Nothing large passes through your server.
- **A good copy is not downloaded again.** If the phone already has the same piece and
  it still works, the install is skipped.
- **The app still asks you.** Android does not let an app install an app silently, so
  the last step is your tap.

## What the console knows

After an install, and whenever the phone connects, it tells the console what it has.
The status on each card comes from the phone, not from a guess. If a piece is removed,
it stops showing as installed.

## If something goes wrong

- **A card stays Not installed.** The phone may be offline, or it refused the copy.
  Open its notification for the reason.
- **The page cannot read the releases.** It keeps the last list it read. Try Refresh
  when the network is back.
- **A card shows Installed: an older version.** The phone has a different copy; install
  the newer one to update it.

## Related

- [Updates and OTA](updates.md) — the app's own update path.
- [The Debian container](container.md) — the userspace, Docker and gVisor.
- [Using a device](android-usage.md) — the terminal, apps, USB and telemetry.
- [The builder](builder.md) — how releases are produced.
