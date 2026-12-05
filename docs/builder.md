# The builder

> **Install this before your first deploy.** `vyzorix build` delegates to the builder;
> it is what compiles your project into the ARM64 artifact the device runs. Without it,
> there is nothing to deploy into the container.

`vyzorix-builder` turns a project and a build recipe into the digest-pinned artifacts a
deploy manifest references: tarballs at a public HTTPS URL, pinned by `sha256`, tagged
by architecture and kind.

It is the producer half of the pipeline. It never touches a device; the device applies
what the server signs.

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/Vyzorix/vyzorix-builder/main/install.sh | sh
```

The script verifies the download against the release's `SHA256SUMS` and checks that
Docker is present, because builds run in containers. Set `PREFIX` to change the install
directory, or `VYZORIX_BUILDER_VERSION` to pin a release.

## One command per runtime

Point it at a project and get an artifact plus the manifest block to paste:

```bash
vyzorix-builder golang --project . --app myapp
vyzorix-builder python --project . --app myapp
vyzorix-builder rust   --project . --app myapp
```

Run `vyzorix-builder` with no arguments for the full list.

## Runtimes

| Runtime | Output |
|:--|:--|
| `golang`, `rust`, `zig`, `deno`, `bun`, `dotnet`, `jvm` | A self-contained binary. |
| `python`, `ruby`, `php`, `node` | The app plus its runtime. |
| `node-webroot` | Static files, no runtime. |
| `containerfile` | Anything else, through your own Containerfile. |

## Plan, build, publish

`vyzorix build` drives the builder over a JSON stdin/stdout protocol. The same three
commands are available directly:

```bash
vyzorix-builder plan    < request.json   # what a build would do; runs no Docker
vyzorix-builder build   < request.json   # build and publish every artifact
vyzorix-builder publish < request.json   # publish files that already exist
```

A `build` or `plan` request carries the recipe, `projectDir`, `abis` and a `publish`
block. A `publish` request carries an `artifacts` list instead of a recipe.

Exit codes: `0` success, `1` a refusal, `2` a usage or local failure.

## Publishing

Three backends, chosen by `publish.backend`:

| Backend | What it does |
|:--|:--|
| `composite` (recommended) | Bytes to a device store (a plain, credentialless URL); the build record to GHCR. |
| `ghcr` | The artifact as an OCI blob plus a tagged image. Needs `packages:write`. |
| `object` | An S3/R2 public prefix. |
| `local` | Dev and dry runs only; the device cannot fetch a `file://` URL. |

**Why composite is the default recommendation.** A GHCR blob URL is not a
device-fetchable URL: an unauthenticated GET gets a `401` challenge even for a public
package, and the redirected CDN URL expires in minutes. The device fetches with a plain
GET and no credential, so its URL must be an object store. GHCR stays as the
human-browsable record of the build.

Before it reports success, the builder fetches what it published and checks the
`sha256`, so a URL serving the wrong bytes is refused here rather than discovered on
the device.

## Build recipe

`vyzorix build` reads `vyzorix.build.toml`, resolves the target architecture from the
device, calls the builder, and writes the `vyzorix.toml` manifest. See
[The `vyzorix.toml` manifest](manifest.md) and the
[`vyzorix-spec`](https://github.com/Vyzorix/vyzorix-spec) schema for the recipe fields.
