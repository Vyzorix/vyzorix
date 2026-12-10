# Accounts, organizations and sharing

A Vyzorix server can host more than one person and more than one set of devices. The
unit is the **organization**: devices, commands, updates, API keys and telemetry all
belong to one.

## Membership is invitation-only

Public registration and OAuth can create an *account*, but an account becomes a
*member* of an organization only by accepting an invitation. There is no open join.

1. An admin invites an email address and chooses a role.
2. The invitee receives a link with a token.
3. Accepting creates the membership. Rejecting leaves the account outside the
   organization.
4. Invitations expire if they are not accepted.

The one exception is organisation SSO with automatic provisioning turned on: a
person who signs in through the organisation's identity provider with a verified,
allowed email becomes a member with the configured default role. A suspended
member stays suspended, and an existing member keeps their current role. See
[Organisation SSO](sso.md).

## Roles

| Role | What it can do |
|:--|:--|
| `super_admin` | Everything, including deletes, member management and organization transfer. |
| `admin` | Read and write every resource, but no delete. |
| `operator` | Read-only across every resource. |
| `viewer` | Read-only on safe resources; critical and privacy-specific resources are withheld. |

Delete is the organization owner's authority. A role is a default, not a ceiling:
a **grant** can widen it for one resource and one scope, so a member can hold
`devices.read` across the organization and `devices.shell.write` on a single device.

Temporary elevation raises a role for a bounded time and records why. Every change to
access lands in the audit trail.

## Sharing a device

You do not have to be the only user of a phone.

1. Open the organization's members page and invite the person by email.
2. Choose the role they should have across the organization.
3. If they only need one device, keep the organization role small and add a grant for
   that device.
4. They sign in, accept, and see only what the role and grants allow.
5. Revoke the membership or the grant at any time. The device stays enrolled.

The owner keeps the final say: a device you share is still your device.

## API keys

API keys are for scripts and integrations that act as a person. A key carries a
scope:

| Scope | Methods |
|:--|:--|
| `read` | GET, HEAD |
| `write` | GET, POST, PATCH, HEAD |
| `admin` | All methods |

Keys can be rotated and revoked, have a monthly request quota, and are listed with
their last use. A key is shown once, at creation.

## Service accounts

A service account is a non-human identity for automation. It belongs to an
organization, acts with a chosen basic role, and carries its own scoped, rotatable
tokens. Use one for CI or a long-running integration instead of a person's API key.
See [API access from any machine](api-access.md) for creating a token and calling the
API.

## Audit

Every privileged action — sign-in, membership change, grant, key creation, command,
deploy, settings change — is recorded with the actor, the action, the target, the
result and the trace ID. The console exposes the audit trail per organization and per
security activity.
