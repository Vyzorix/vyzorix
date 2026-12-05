# Telemetry

Each device reports its health on a schedule. The server keeps the samples, aggregates
them for the organization, and feeds them to alerts.

## What is collected

| Area | Samples |
|:--|:--|
| **CPU** | Load, per-core usage, process count. |
| **Memory** | Used, free, app and native heap, PSS, threads. |
| **Battery** | Level, charging state, temperature, health. |
| **Thermal** | Zone temperatures and headroom. |
| **Network** | Interface state, throughput, container network. |
| **Storage** | Volumes, free space, per-app storage. |
| **Device** | Uptime, screen state, connectivity, Wi-Fi identity. |

Samples are per device. The organization view aggregates the **latest** sample from each
device; history is per device.

## The organization view

**Telemetry** in the console shows:

- the health of the estate at a glance
- devices that need attention first
- load, battery and storage distribution
- the latest sample per device

It answers "which device is in trouble right now", not "what happened last week".

## Per-device history

Open a device and choose **Telemetry** or **Metrics** to see its series over time. The
same data is available over the API:

```text
GET /v1/telemetry/latest/{device}
GET /v1/telemetry/stats/{device}
GET /v1/telemetry/history
GET /v1/telemetry/estate
```

## Retention

Telemetry is kept for a bounded window, configurable per organization under
**Settings → Retention**. Older samples are pruned; the export endpoint gives you a copy
before they age out.

## From telemetry to alerts

Alert rules read the same samples. A rule can watch one device, a device class or the
whole estate, and fire when a threshold is crossed or an SLO is missed. See
[Alerting](alerting.md).

## Gaps

If a device stops reporting, its last-seen time stops advancing. The device page and the
organization view both show when it was last seen, so a gap is visible rather than
silently averaged away.

## Related

- [Using the console](console.md) — the Telemetry screen.
- [Alerting](alerting.md) — turning samples into notifications.
- [API access](api-access.md) — reading telemetry from a script.
