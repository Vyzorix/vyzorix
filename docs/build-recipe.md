# The build recipe

A deploy needs an artifact: a tarball the device can fetch and unpack. `vyzorix-builder`
produces it from a **build recipe**, `vyzorix.build.toml`, and `vyzorix build` renders
the deploy manifest from the result.

The two files are separate on purpose:

| File | Answers |
|:--|:--|
| `vyzorix.build.toml` | **How** to build the project. |
| `vyzorix.toml` | **What** to deploy, with the artifact pinned by digest. |

You never type a digest by hand. The builder computes it and the CLI writes it into the
manifest.

## A complete recipe

```toml
[build]
version = "v1.2.0"
abi     = ["arm64-v8a"]      # omitted: resolved from --device
suite   = "bookworm"         # the glibc floor the artifact must run against

[[artifact]]
app  = "dashboard"
name = "engine"
lang = "cpp"
path = "engine-c"
build = "make"
cmd  = "/home/apps/dashboard/engine/run.sh"
kind = "dir"

  [artifact.cpp]
  libs        = ["libcurl", "libsqlite3"]
  glibc_floor = "2.36"

[[artifact]]
app   = "dashboard"
name  = "console"
lang  = "node-webroot"
path  = "web"
build = "npm ci && npm run build"
dist  = "dist"
kind  = "webroot"
```

## `[build]`

Settings shared by every artifact.

| Field | Meaning |
|:--|:--|
| `version` | The artifact version; the `v<version>` part of every filename. |
| `abi` | Target ABIs. Omitted, `vyzorix build --device` resolves them from the device. |
| `suite` | The Debian release whose glibc the artifact must run against. Default `bookworm`. |
| `os` | The target OS ABI. Default `linux-android`. |

## `[[artifact]]`

One artifact to build. Artifacts that share an `app` become one app in the manifest.

| Field | Meaning |
|:--|:--|
| `app` | The manifest app this artifact belongs to. |
| `name` | The artifact name; unique within the app. |
| `lang` | The runtime adapter (below). |
| `path` | The project-relative source directory, used as the build context. |
| `cmd` | The entrypoint the device runs; becomes the manifest's `cmd`. |
| `kind` | `dir` (default) or `webroot` for static files. |
| `build` | A build command that replaces the adapter's default. |
| `dist` | The built output directory, for `node-webroot`. |
| `file` | The Containerfile, for `lang = "containerfile"`. |
| `out` | The archive path inside the image, for `containerfile`. |
| `arch` | One ABI, when the artifact is single-architecture. |
| `port`, `expose`, `autostart`, `purge`, `pwa`, `env` | App-level fields, copied to the manifest. |

## Adapters

| `lang` | Produces |
|:--|:--|
| `golang` | A static binary; nothing to resolve on the device. |
| `rust` | A musl static binary. |
| `cpp` | A cross-compiled binary plus its shared-library closure, glibc floor asserted. |
| `node` | A Node server plus production dependencies. |
| `node-webroot` | A static site, architecture-free. |
| `deno`, `bun` | One self-contained binary. |
| `zig` | A static binary via the Zig cross compiler. |
| `dotnet` | A self-contained publish. |
| `ruby`, `php`, `python` | The app plus its runtime dependencies. |
| `jvm` | A GraalVM native image by default; `[artifact.opts] jvm = "jar"` for a fat jar. |
| `containerfile` | Your own Containerfile, which must emit `/out/*.tar.gz`. |

## Run it

```bash
# Build for a device, resolving the ABI from the server, and write the manifest.
vyzorix build --device DEV --file vyzorix.build.toml --manifest-out vyzorix.toml

# Build and deploy in one step.
vyzorix deploy --device DEV --recipe vyzorix.build.toml --build
```

The builder must be installed and on `PATH`, or at `$VYZORIX_BUILDER`. See
[The builder](builder.md).

## What the CLI does, in order

1. Reads the recipe and resolves the target ABIs (the recipe's `abi`, or the device's
   reported architecture).
2. Validates the recipe against the server's published build schema.
3. Delegates to the builder, which picks the adapter, builds in a pinned container,
   resolves the closure, asserts the glibc floor, writes a deterministic tarball and
   publishes it.
4. Renders `vyzorix.toml` from the recipe, the result and the device.
5. Hands the manifest to the normal validate → sign → apply deploy path.

## Related

- [The builder](builder.md) — install, runtimes and publishing backends.
- [The `vyzorix.toml` manifest](manifest.md) — the file this recipe produces.
- [Deploying an application](deploy.md) — what happens after the artifact exists.
