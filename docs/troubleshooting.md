# Troubleshooting

Start with the symptom, then the check. Most problems are one of: the phone is offline,
the session lacks a permission, or the server cannot reach something it needs.

## Sign-in and account

| Symptom | Check |
|:--|:--|
| "Invalid credentials" | The email is the one you were invited with. A wrong password and an unknown email look the same on purpose. |
| Locked out | Wait for the lockout window, or ask an admin to clear it. Repeated failures increase the wait. |
| MFA code rejected | The phone's clock is correct; TOTP is time-based. Use a backup code if the authenticator is lost. |
| Step-up keeps failing | Use a factor you have enrolled. An emailed code needs working email delivery on the server. |
| Invitation link does not work | Invitations expire. Ask an admin to send a new one. |

## Devices

| Symptom | Check |
|:--|:--|
| Device shows offline | The foreground-service notification is present, the phone has network, and it can reach the server over HTTPS. |
| Device disappears overnight | Battery optimisation is off, and "pause app activity if unused" is disabled. |
| Device never appears in the inbox | The pairing code expired; generate a new one on the device. |
| Wrong organization | A device belongs to one organization. Transfer it, or enrol it in the right one. |

## Terminal and container

| Symptom | Check |
|:--|:--|
| Terminal disconnects | Reconnect; the shell is in `tmux` and reattaches. |
| "Command not found" | The command is outside your session's scope, or the app is not installed. Run `vyzorix` to see what you may call. |
| Docker is missing | Run `vyzorix wruntime set runtime=runsc docker=true`, poll `vyzorix wruntime` until `ready`, then open a new terminal. |
| Wireless debugging will not pair | Enable Developer options → Wireless debugging, read a fresh code, and run `vyzorix wdbg set enabled=true code=…`; add `host=` if mDNS fails. |
| Container is slow or killed | A phone reclaims memory. Check telemetry; the container is a personal lab, not a server with an SLA. |

## Build and deploy

| Symptom | Check |
|:--|:--|
| `vyzorix build` says the builder is missing | Install `vyzorix-builder` and put it on `PATH`, or set `$VYZORIX_BUILDER`. |
| Build fails on glibc | The artifact must run against the device's Debian suite. Set `suite` or the `glibc_floor`. |
| Deploy refused by schema | The manifest is validated against the server's schema. Read the field path in the error. |
| Deploy refused by authorisation | Your role or grant does not cover that device. Ask an admin, or use a deploy credential. |
| Device does not apply the deploy | The device is offline, or the artifact URL is not reachable with a plain GET. Check the digest and the URL. |
| Digest mismatch | The published bytes changed. Rebuild and redeploy; never edit the digest by hand. |

## Provisioning

| Symptom | Check |
|:--|:--|
| Connection check fails | The token can read the repository, and the host is reachable from the server. |
| Source never syncs | The schedule is enabled, the branch exists, and the URL has no password in it. |
| Resource shows **Drifted** | Something changed the device outside the source. Decide whether the repository or the device should change. |
| File is refused | The device id must match its folder, and `cmd` must live inside the app's folder. |
| Nothing installs | The artifacts must be built for the device's architecture first. See [The builder](builder.md). |

## Telemetry and alerts

| Symptom | Check |
|:--|:--|
| A device has no telemetry | The agent is running and connected; the last-seen time tells you when it stopped. |
| An alert did not notify anyone | The rule has a matching route, the contact point is healthy, and no silence covers it. |
| Too many alerts | Group by `device_id` or `device_class`, raise the threshold, or add a silence with a reason. |

## API

| Symptom | Check |
|:--|:--|
| `401` | The token is missing, expired or revoked. |
| `403` | The token's scope does not cover the action or the resource. |
| `429` | The monthly quota or a rate limit is exhausted; read `retry_after`. |
| CORS error in the browser | `ALLOWED_ORIGINS` on the server must match the console origin. |
| `docs_url` 404 | The documentation site was rebuilt; use the error code index. |

## Server

| Symptom | Check |
|:--|:--|
| The server will not start | `DATABASE_URL`, `JWT_SECRET`, `SESSION_SECRET` and `ALLOWED_ORIGINS` are set. |
| Everyone is signed out | The session secret changed. Sessions are encrypted with it. |
| The console cannot reach the API | The reverse proxy forwards the API path, and TLS is valid. |
| Disk grows | Telemetry retention and log retention are configured; prune or export. |

## Still stuck

Open an issue on the relevant repository with the trace ID from the error response. It
matches the server log entry for that request.
