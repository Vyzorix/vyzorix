# Account security

Your account is the key to every device you can reach. This page covers how sign-in
works, how to protect it, and how to review what has happened.

## Sign-in

The server supports four ways in:

- **Password.** Stored as a slow hash, never returned by the API.
- **OAuth.** Google or GitHub, when the server has it configured.
- **Organisation SSO.** The organisation's own OpenID Connect provider. See
  [Organisation SSO](sso.md).
- **Passkey.** A WebAuthn credential held by your device; no password to phish.

If your organization requires MFA, you are sent to enrolment before the console opens.

## Sessions

A session is a cookie, encrypted and signed by the server. The default lifetime is 24
hours, and an idle session closes sooner. When a session expires or is revoked, the
client returns you to sign-in.

From **Profile → Security** you can see your sessions and known browsers, and revoke any
you do not recognise. Revoking a session takes effect on the next request.

## Multi-factor authentication

Three factors are available, and you can hold more than one:

| Factor | Use |
|:--|:--|
| **Authenticator app (TOTP)** | A six-digit code that changes every 30 seconds. |
| **Backup codes** | Single-use codes for when the authenticator is unavailable. |
| **Passkey** | A device-bound credential, used instead of a password and for step-up. |

Enrol from **Profile → Security**. Store backup codes offline; each works once. If you
lose every factor, an organization admin can help you recover access.

After a successful code, the browser is **trusted for 30 days** (the
`trusted_browser_days` preference, 1–3650), so the same browser is not asked again.
Signing in with an SSO provider — Google, GitHub or an organisation's OIDC — is
treated as the second factor; a deployment that wants the app code after SSO too can
set `MFA_TRUST_SSO=false` on the server.

## Step-up

Some actions are sensitive enough to ask for a fresh proof even when you are already
signed in: opening a shell, a destructive command, changing security settings. This is
**step-up**. The server offers the factors you have — a passkey, a TOTP code, a backup
code, or an emailed code — and the action proceeds only after one succeeds.

Step-up is per action and short-lived. A proof for one action does not authorise another.

## Password and email

- **Change password** from **Profile → Security**. The policy requires a minimum length
  and a mix of character classes, and refuses a password found in a known breach.
- **Reset** from the sign-in screen. The link is single-use and expires.
- **Verify email** when you change it; the new address is not active until confirmed.

## Account lockout

Repeated failed sign-ins lock the account for a short, increasing window. The response
tells the client how long to wait. A successful sign-in or an admin action clears it.

## Security activity

**Profile → Security → View activity** lists recent security events: sign-ins, MFA
changes, passkey changes, session revocations and step-up proofs. Each entry carries the
time, the action and the trace ID, so it can be matched against server logs.

## What to do

- Turn on a passkey or an authenticator app before you enrol a device.
- Keep backup codes somewhere offline.
- Review sessions and security activity after any suspicious sign-in.
- Use a separate service account for automation; do not put a personal key in a script.
  See [API access from any machine](api-access.md).
- If your organization allows it, require MFA for every member in
  **Administration → Authentication**.
