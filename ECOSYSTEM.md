> The repositories are being consolidated under the `vyzorix` GitHub organisation. Until the transfer completes, the links below point at the current owner.

## The Vyzorix ecosystem

Vyzorix is a self-hosted control plane for the Android devices you own: enrol a fleet, run
signed commands, stream telemetry and alerts, and ship apps through an ARM64 build pipeline.

| Repository | What it does |
|:--|:--|
| [`vyzorix`](https://github.com/VinnsEdesigner/VYZORIX) | Server, REST + GraphQL API, web console, API client and UI kit. |
| [`vyzorix-cli`](https://github.com/VinnsEdesigner/vyzorix-cli) | The `vyzorix` command: login, deploy, secrets, logs. |
| [`vyzorix-spec`](https://github.com/VinnsEdesigner/vyzorix-spec) | The `vyzorix.toml` manifest specification. |
| [`vyzorix-builder`](https://github.com/VinnsEdesigner/vyzorix-builder) | Cross-compiles ARM64 artifacts and publishes them to an OCI registry. |
| [`vyzorix-android`](https://github.com/VinnsEdesigner/Vyzorix-android) | The Android agent, device runtime and app container. |

Start with the [platform overview](https://github.com/VinnsEdesigner/VYZORIX/blob/main/DOCUMENTATION/VYZORIX_PLATFORM_OVERVIEW.md)
and the [documentation index](https://github.com/VinnsEdesigner/VYZORIX/blob/main/DOCUMENTATION/README.md).
Licensed under GPL-3.0.
