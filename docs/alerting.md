# Alerting

Alerting watches the telemetry and tells the right person when something is wrong. It has
four parts: rules, contact points, routing and on-call.

## Rules

A rule has a metric, a condition, a severity and labels.

| Kind | Fires when |
|:--|:--|
| **Threshold** | A metric crosses a value, such as battery below 15% or thermal above a limit. |
| **SLO** | A success or reporting rate misses a target over a window. |

A rule can group its instances:

| `group_by` | Instances per |
|:--|:--|
| `auto` | The metric's natural grouping. |
| `estate` | One instance for the whole organization. |
| `device_class` | One per device class. |
| `device_id` | One per device. |

Each rule names its severity, which routing uses to decide who is told.

## Contact points

A contact point is a destination:

- **Email**
- **Webhook**
- **Slack**
- **PagerDuty** (OAuth)
- **Opsgenie**

A contact point can be shared by several rules. Delivery history shows what was sent and
whether it arrived.

## Routing

Routing matches a rule's labels and severity to a contact point. A rule with no match
still fires and appears in the console; it just does not page anyone.

## On-call and escalation

An escalation policy says who is told first, after how long, and who is next. An on-call
schedule says which person is current. Together they decide the path from "a rule fired"
to "the right person was woken".

## Silences and acknowledgement

- **Acknowledge** an instance to say a person has seen it. It stops escalating.
- **Silence** matching instances for a window, with a reason. A silence is visible and
  expires; it is not a delete.

## History and annotations

**History** keeps resolved and past instances. An annotation marks a deploy, a change or
an incident on the timeline, so a firing alert can be read next to what caused it.

## The alert lifecycle

1. A sample crosses a rule.
2. An instance opens, with a severity and labels.
3. Routing selects a contact point and an escalation policy.
4. The on-call person is notified.
5. Someone acknowledges, or the condition clears.
6. The instance resolves and is kept in history.

## Related

- [Telemetry](telemetry.md) — the samples rules read.
- [Using the console](console.md) — the Alerts tabs.
