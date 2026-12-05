# Commands

A command asks one device to do one thing: report its status, wake up, or check for an
update. Every command is signed, and the dangerous ones are gated.

The agent defines which commands exist. The console and the API only offer the commands
a device supports.

## What happens to a command

1. **You send it** from the device's **Commands** tab, or over the API.
2. **The server checks the risk tier.** Low-risk commands proceed; high-risk ones need a
   confirmation token; critical ones need MFA *and* a token.
3. **The server signs the command** with the device's key and records it.
4. **The device verifies the signature** before it acts. A command that does not verify
   is refused.
5. **The result comes back** over the device connection, or later through the outbox and
   push wake-up if the device was offline.
6. **The outcome is audited**, with the actor, the risk tier and the trace ID.

## Risk tiers

| Tier | Meaning | Examples |
|:--|:--|:--|
| `zero` | Pure read, no side effects. | `device.status` |
| `low` | Minor and reversible. | `device.wake_up`, `device.check_update` |
| `medium` | Mutates user data. The default for an unclassified command. | — |
| `high` | System configuration or organization-wide impact. | Reserved for sensitive operations. |
| `critical` | Destructive and irreversible. | Reserved for the most sensitive operations. |

## Confirmation

A high-risk command returns a confirmation challenge. You complete it and retry with the
confirmation token. A critical command needs a valid token **and** a fresh MFA or
step-up proof; neither alone is enough.

A confirmation token is scoped to the command, bounded by a short TTL, and single-use.

## Delivery

- **Online:** the command goes down the device's WebSocket immediately.
- **Offline:** it waits in the outbox. A push message can wake the device, and the
  command is delivered when it reconnects.
- **Pending limit:** a device holds a bounded number of pending commands. When it is
  full, new commands are refused until existing ones complete or expire.
- **Timeout:** a command that is not answered within its expiry is marked failed.

## Reading the result

The command record carries its status, the device's reported failure reason, the risk
tier, the actor and the timestamps. The **Commands** tab shows the same data, and the
audit trail keeps the record after the command is pruned.

## From automation

Send commands over the API with a [service account](api-access.md) or a
[personal key](api-keys.md). A key that must run a high-risk command needs the matching
scope and, where policy allows, step-up exemption.

## Related

- [Using the console](console.md) — the Commands tab.
- [API access from any machine](api-access.md) — sending commands from CI.
