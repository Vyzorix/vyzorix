# The `vyzorix.toml` manifest

`vyzorix.toml` is the file you write to say what should run on one device. It is the
source of truth for the CLI, the builder and the server: if a value is not in the
manifest, it does not exist.

One manifest targets **one device**. A second phone is a second manifest and a second
deploy.

## A complete example

```toml
[device]
id   = "dev-0001"
org  = "org-dev-0001"
name = "kitchen phone"

[[app]]
name      = "dashboard"
cmd       = "/home/apps/dashboard/run"
port      = 8080
autostart = true
expose    = "loopback"

  [app.env]
  PORT = "8080"

  [app.secrets]
  DATABASE_URL = ""

  [[app.artifact]]
  name   = "bundle"
  url    = "https://example.com/dashboard-1.4.0.tar.gz"
  sha256 = "9f2c…64-hex-characters…"
  arch   = "arm64-v8a"
  kind   = "dir"
```

## `[device]`

| Field | Type | Required | Meaning |
|:--|:--|:--|:--|
| `id` | string | yes | The target device. It must belong to your organization. |
| `org` | string | yes | Checked against the organization you are deploying in. |
| `name` | string | no | Display only. Defaults to the server's name for the device. |

## `[[app]]`

One block per app. Order is significant: it is the order the device applies.

| Field | Type | Default | Meaning |
|:--|:--|:--|:--|
| `name` | string | — | `[a-z0-9-]{1,32}`, unique in the file. Becomes the folder name and the registry key. |
| `cmd` | string | — | What to run. See [The `cmd` rule](#the-cmd-rule). |
| `port` | int | none | 1–65535. Required when `expose` is not `loopback`. |
| `autostart` | bool | `true` | Whether the supervisor starts it with the container. |
| `expose` | enum | `loopback` | `loopback`, `lan` or `cloud`. `cloud` is refused in v1. |
| `purge` | bool | `false` | The only thing that deletes an app's data. |
| `env` | table | `{}` | Configuration only. A value that looks like a secret is refused. |
| `secrets` | table | `{}` | Secret **names**; every value must be the empty string. |
| `pwa` | bool or table | `false` | Generate a web-app manifest for a webroot. |

## `[app.env]` and `[app.secrets]`

`env` holds ordinary configuration. `secrets` holds names only; the values are set
separately with `vyzorix secrets set` and delivered over an encrypted channel. A secret
is never written into the manifest or the signed config.

## `[[app.artifact]]`

An artifact is a referenced, digest-pinned blob the app is built from.

| Field | Type | Required | Meaning |
|:--|:--|:--|:--|
| `name` | string | yes | Unique within the app per `arch`. |
| `url` | string | yes | `https` only, literal, no template variables. |
| `sha256` | string | yes | 64 hex characters. Mandatory. |
| `arch` | enum | no | `arm64-v8a`, `armeabi-v7a` or `x86_64`. |
| `size` | int | no | Informational. A mismatch is not an error. |
| `kind` | enum | `dir` | `dir`, or `webroot` for static files. |

The digest is mandatory because the device fetches the bytes itself. A signature proves
who asked for the deploy; the digest proves the bytes are the ones that were asked for.

## The `cmd` rule

`cmd` must resolve to a real file inside the app's own directory, and it is executed
without a shell:

1. It must be absolute and start with `/home/apps/<app.name>/`.
2. It must contain no shell metacharacters.
3. After resolving symlinks, it must still be inside the app's directory.
4. It must exist and be executable when the device applies the config.

A manifest that could name any command would be remote code execution with a signature.
The rule is checked when the server compiles the manifest and again when the device
applies it.

## `expose` and `port`

| `expose` | Meaning | Needs |
|:--|:--|:--|
| `loopback` | Reachable only from the device. The default. | nothing |
| `lan` | Reachable from the local network. | a `port`, and a token |
| `cloud` | Reachable through the cloud relay. | refused in v1 |

`port` is the port the app listens on inside the container.

## What the manifest is not

- **Not a fleet description.** One manifest, one device.
- **Not a shell script.** It declares; the device enforces.
- **Not the build recipe.** `vyzorix.build.toml` describes how to produce an artifact;
  the manifest references the result by URL and digest.
