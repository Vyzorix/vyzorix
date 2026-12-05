# The Vyzorix CLIs

There are two tools called `vyzorix`, and the names matter.

| CLI | Runs on | What it does |
|:--|:--|:--|
| **Deploy CLI** | Your machine or CI | `login`, `build`, `deploy`, `secrets` — pushes a manifest to a device. |
| **On-device CLI** | The phone, inside the container | The phone's own APIs as commands: `battery`, `camera`, `wifi`, … |

The deploy CLI ships in [`vyzorix-cli`](https://github.com/Vyzorix/vyzorix-cli). The
on-device CLI ships with the Android agent.

## Install the deploy CLI

```bash
curl -fsSL https://raw.githubusercontent.com/Vyzorix/vyzorix-cli/main/install.sh | sh
```

Or with Go 1.27+:

```bash
go install github.com/Vyzorix/vyzorix-cli/cmd/vyzorix@latest
```

Both put `vyzorix` on your `PATH`. Set `PREFIX` to change the script's target, or
`VYZORIX_VERSION` to pin a release.

## Sign in

```bash
vyzorix login --server https://your-server --api-key KEY [--org ORG]
```

`login` proves the credential against the server before saving anything. It stores the
server, organization and credential in `~/.config/vyzorix/config.toml` (mode `0600`),
so later commands need only the device. A flag or an environment variable overrides a
saved value.

Use `--deploy-credential` instead of `--api-key` when you have a device-scoped CI
token.

```bash
vyzorix whoami [--device DEV]   # who the server thinks you are, and the device tier
vyzorix logout                  # remove the saved config
```

## Deploy

```bash
vyzorix deploy --device DEV [--org ORG] [--file vyzorix.toml] [--dry-run] [--build]
```

- `--dry-run` compiles and authorises, but delivers nothing.
- `--build` runs `vyzorix build` first and deploys the result.

## Build

```bash
vyzorix build --device DEV [--file vyzorix.build.toml] [--manifest-out vyzorix.toml]
```

`build` reads a build recipe, resolves the target architecture from the device,
delegates to [`vyzorix-builder`](https://github.com/Vyzorix/vyzorix-builder), and
renders the `vyzorix.toml` manifest from what the builder produced. See
[The builder](builder.md).

> **Install the builder first.** The CLI compiles nothing itself. `vyzorix build` looks
> for `vyzorix-builder` on `PATH` or at `$VYZORIX_BUILDER`; without it, there is no
> ARM64 artifact to deploy.

## Secrets

```bash
vyzorix secrets set   --device DEV <app> KEY=VALUE
vyzorix secrets list  --device DEV <app>
vyzorix secrets unset --device DEV <app> KEY
```

Secret values are stored encrypted and delivered over an encrypted channel. They are
never written into the manifest.

## Other commands

```bash
vyzorix docker ...          # drive the container runtime on a device
vyzorix shell --device DEV  # pair once with a code, then open a shell
vyzorix instance-role ...   # instance administration (server admins)
vyzorix instance-admins ...
vyzorix version
```

## Environment variables

| Variable | Purpose |
|:--|:--|
| `VYZORIX_SERVER` | Server base URL. |
| `VYZORIX_ORG` | Organization id. |
| `VYZORIX_API_KEY` | User API key. |
| `VYZORIX_DEPLOY_CREDENTIAL` | Device-scoped CI token. |
| `VYZORIX_BUILDER` | Path to the builder binary. |

## Exit codes

| Code | Meaning |
|:--|:--|
| `0` | Success. |
| `1` | The server refused. Its reason is printed verbatim. |
| `2` | Usage error, or the command never reached the server. |

The distinction matters in CI: `1` is a policy answer, `2` is a broken invocation or
an unreachable server.

## The on-device CLI

Inside a device's terminal:

```bash
vyzorix                 # who you are, and the commands you may run
vyzorix whoami
vyzorix battery
vyzorix camera --help
```

It prints JSON, exits non-zero on failure, and shows only the commands the session may
call. See [Using a device](android-usage.md).
