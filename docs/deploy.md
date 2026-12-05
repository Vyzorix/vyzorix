# Deploying an application

A deploy starts with a manifest and ends with a running app on one device. The
manifest is the source of truth: the CLI, the builder and the server all read the same
document, and nothing runs that the manifest does not declare.

## The manifest

`vyzorix.toml` declares one device and the apps that should run on it:

```toml
[device]
id  = "dev-0001"
org = "org-dev-0001"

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
  sha256 = "…"
```

Every field is documented in [The `vyzorix.toml` manifest](manifest.md).

## Before you deploy: install the builder

The deploy CLI does not compile your application. It delegates to
[`vyzorix-builder`](builder.md), which turns the project into an **ARM64 artifact** the
phone can run, publishes it, and returns the URL and digest the manifest records.

Install the builder before the first build:

```bash
curl -fsSL https://raw.githubusercontent.com/Vyzorix/vyzorix-builder/main/install.sh | sh
```

`vyzorix build` looks for `vyzorix-builder` on `PATH`, or at `$VYZORIX_BUILDER`. Without
it, `vyzorix build` and `vyzorix deploy --build` cannot produce an artifact, so there is
nothing to deploy.

## Build the ARM64 artifact

Point the builder at your project, or let the CLI drive it from a build recipe:

```bash
vyzorix build --device dev-0001
```

The builder resolves the device's architecture, cross-compiles for ARM64, publishes the
artifact, and writes `vyzorix.toml` with the URL, `sha256` and `arch` filled in. See
[The builder](builder.md) for the runtimes and publishing backends.

## What happens

1. **The builder compiles the app.** It produces the ARM64 artifact and publishes it.
2. **You write the manifest.** One device, one or more apps, each artifact pinned by URL
   and `sha256`.
3. **The CLI validates it locally** against your server's published schema, so a typo
   is caught before anything is uploaded.
4. **The server authorises the deploy.** It checks that you may deploy to that device,
   in that organization, with your role and grants.
5. **The server compiles and signs.** The manifest becomes a signed document. The
   server keeps the current version and the last good one.
6. **The device verifies offline.** It checks the signature with the key it already
   trusts, then fetches the artifacts the document names.
7. **The device checks every digest and installs atomically.** A failed download or a
   digest mismatch changes nothing.
8. **The app starts** under the container's supervisor, which restarts it if it exits.

If the device is offline, the deploy waits. The phone does not need to reach the server
to know what to run; it needs the signed document and the bytes.

## One device per deploy

A manifest targets one device. Deploying to a second phone is a second manifest and a
second deploy. This is deliberate: it keeps a failure small and the state obvious.

## Credentials for CI

A **deploy credential** is a device-scoped token that lets a pipeline deploy without a
person's session. Scope it to one device; if it leaks, the blast radius is that device.

## Secrets

An app can declare the secret names it needs. Values are set separately with
`vyzorix secrets set`, stored encrypted, and delivered over an encrypted channel. A
secret is never written into the manifest or into the signed config.

## Rollback

The server keeps the last good version. If a deploy fails at the device, the previous
version keeps running. Re-deploying an earlier manifest restores it.

## Provision from git instead

If you would rather keep the manifest in a repository than run the CLI, provisioning
reads `devices/<device-id>/vyzorix.toml` from GitHub, GitLab or any git host on a
schedule. See [Provision from your own git repository](provisioning.md).

## Related

- [The Vyzorix CLIs](cli.md) — `login`, `build`, `deploy`, `secrets`.
- [The builder](builder.md) — producing the artifact the manifest references.
- [The `vyzorix.toml` manifest](manifest.md) — every field.
