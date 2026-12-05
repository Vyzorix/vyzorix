# API access from any machine

You can reach your devices from any machine — a laptop, a CI runner, a small server —
with a service account and an API token. No browser, no session, no SSH.

## Why a service account

A service account is a non-human identity in one organization. It has its own tokens,
its own role, and no link to a person. When a token leaks you rotate it without touching
anyone's account; when someone leaves, the automation keeps running.

## 1. Create the service account

In the console, open **Members → Service accounts** and create one. Choose the smallest
role that does the job:

| Role | What it can do |
|:--|:--|
| `viewer` | Read devices, telemetry and status. |
| `operator` | Read, run commands, and open a terminal where granted. |
| `admin` | Read and write every resource, but no delete. |

Add a grant when the automation only needs one device. A token is the account's role
plus its grants, resolved by the same evaluator a person's role uses.

## 2. Mint a token

Create a token on the service account and choose:

- a **basic role** (`viewer`, `operator` or `admin`);
- optional **fixed-role grants**, each at its own scope;
- an optional **expiry**.

The full key is shown **once**. Store it in a secret manager, not in a shell history.
If you lose it, rotate — you cannot read it back.

## 3. Call the API

Send the key as a bearer token:

```bash
export VYZORIX_TOKEN="vxyz_sa_…"

curl -H "Authorization: Bearer $VYZORIX_TOKEN" \
  https://your-server/v1/dashboard/devices
```

Useful endpoints from any machine:

| What | Endpoint |
|:--|:--|
| List devices | `GET /v1/dashboard/devices` |
| Latest telemetry for a device | `GET /v1/telemetry/latest/<device-id>` |
| Organization telemetry | `GET /v1/telemetry/estate` |
| Terminal (WebSocket) | `GET /v1/dashboard/device/<device-id>/terminal` |

The deploy CLI accepts the same credential:

```bash
vyzorix login --server https://your-server --api-key "$VYZORIX_TOKEN"
vyzorix deploy --device <device-id>
```

## Scopes and least privilege

A token's role is a default, and a grant can widen it for one resource and one scope.
Give a token `devices.read` across the organization and `devices.shell.write` on one
device, rather than an admin role everywhere.

API keys carry an explicit `action:scope` permission, a monthly quota, and an optional
step-up exemption. Prefer one token per integration: revoking one then does not disturb
the others.

## High-risk actions

Opening a shell and other critical actions still go through the confirmation and
step-up path, even for automation. If a job must perform one, use a token with step-up
exemption, scope it to the device it needs, and review its use in the audit trail.

## Securing your account

- **Turn on MFA.** Add a passkey or an authenticator app. Step-up then protects
  sensitive actions with a fresh proof.
- **Keep roles small.** Use `viewer` or `operator` for day-to-day work, and `admin` only
  when you must change the organization.
- **Scope machine credentials.** One service account and one token per integration, with
  the narrowest role and grant that works.
- **Rotate and expire.** Rotate tokens on a schedule, set an expiry where you can, and
  revoke a token the moment it is no longer needed.
- **Watch sessions.** Review active sessions and revoke any you do not recognise.
- **Read the audit trail.** Every sign-in, membership change, command, deploy and token
  event is recorded with the actor, the target and the trace ID.
- **Serve it over TLS.** Put the server behind a reverse proxy, and set `ALLOWED_ORIGINS`
  to your console origin rather than `*`.

## Revoke

Disable the service account, or revoke one token, from the console. A revoked token
authenticates nothing immediately; the rest of the account's tokens keep working until
you revoke them too.
