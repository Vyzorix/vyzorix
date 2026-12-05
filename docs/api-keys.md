# Personal API keys

An API key lets a script or a tool act as **you**. It is a bearer credential with an
explicit permission, a monthly quota and an optional expiry.

For automation that should not belong to a person, use a
[service account](api-access.md) instead. A personal key is for your own tooling; a
service account survives you leaving and can be revoked without touching your account.

## Create a key

Open **Developer → API keys → Keys**, choose **Create key**, and give it:

| Field | What it means |
|:--|:--|
| **Name** | What the key is for, such as `laptop-cli`. |
| **Scope** | The permission the key carries, as `action:scope`. |
| **Expiry** | Optional. No expiry means it lives until revoked. |

The full key is shown **once**. Copy it into a secret manager; the server stores only a
hash and a visible prefix.

## Scope

A scope is an `action:scope` pair, not a read/write/admin enum. Examples:

| Scope | Allows |
|:--|:--|
| `devices.read:org:*` | Read every device in the organization. |
| `devices.write:org:*` | Create, update and delete devices. |
| `devices.shell.write:device:<id>` | Open a shell on one device. |
| `telemetry.read:org:*` | Read telemetry for the organization. |
| `deploy.write:device:<id>` | Deploy to one device. |

Give a key the narrowest action and scope that does the job. A key scoped to one device
cannot reach another, even if the request names it.

## Quota

Each key has a monthly request counter. When it is exhausted the API answers with a rate
limit error until the period resets. The **Usage** tab shows the count and the last use.

## Step-up exemption

Automation cannot answer a step-up challenge. A key can be marked **step-up exempt** so
it can perform an action that would otherwise require a fresh proof. Use this sparingly,
scope the key to the device it needs, and review its use in the audit trail.

## Rotate and revoke

- **Rotate** replaces the secret and returns the new key once. The old secret stops
  working immediately.
- **Revoke** deletes the key. A revoked key authenticates nothing.

Rotate on a schedule, and immediately if a key may have leaked.

## Use it

```bash
export VYZORIX_API_KEY="vxyz_…"

curl -H "Authorization: Bearer $VYZORIX_API_KEY" \
  https://your-server/v1/dashboard/devices
```

The deploy CLI accepts a key directly:

```bash
vyzorix login --server https://your-server --api-key "$VYZORIX_API_KEY"
```

## Keys versus service accounts

| | Personal API key | Service account |
|:--|:--|:--|
| Belongs to | a person | the organization |
| Survives the person leaving | no | yes |
| Typical use | your laptop, a one-off script | CI, a long-running integration |
| Tokens | one secret per key | several tokens per account |
