# Organisation SSO with OpenID Connect

An organisation can let its own identity provider sign people in. This is
per-organisation SSO over OpenID Connect (OIDC): each organisation points at its
own issuer, registers its own client, and decides who may use it. It is separate
from the deployment-wide Google and GitHub sign-in that the server may offer.

This page covers what SSO does, how to configure it in the console, the sign-in
flow, the API, and the security rules that apply.

## What it is, and what it is not

- **It is** authorization code flow with PKCE against one OIDC issuer per
  organisation.
- **It is** optional. An organisation with no configuration simply does not show
  an SSO button.
- **It is not** SAML. Only OIDC discovery is supported.
- **It is not** SCIM or directory sync. Accounts are created or matched when a
  person signs in, not ahead of time.
- **It is not** group or role mapping. Every new member gets the configured
  default role; existing members keep the role they have.
- **It is not** a per-user setting. SSO belongs to the organisation.

## Who can configure it

| Action | Required permission |
|:--|:--|
| Read the configuration | `settings.read` on `org:*` |
| Save, test or delete it | `settings.write` on `org:*` |

In the fixed roles, `admin` and above hold `settings.write`; `viewer` and
`operator` can read. A read-only member sees the tab but cannot change it.

## Configure it in the console

Open **Settings → SSO** for the organisation. The tab has two parts: the
provider settings and the sign-in behaviour.

| Field | What it does |
|:--|:--|
| **Enabled** | Offers the provider on the sign-in page. A saved but disabled configuration is ignored. |
| **Issuer URL** | The provider's discovery base, for example `https://id.example.com`. The server reads `<issuer>/.well-known/openid-configuration`. |
| **Client ID** | The client identifier registered at the provider. |
| **Client secret** | The client secret registered at the provider. Stored encrypted and never returned; leave it blank on an update to keep the stored one. |
| **Callback URL** | The exact redirect URI to register at the provider. It is shown read-only and is `<server base URL>/v1/auth/oidc/callback`. |
| **Sign-in button label** | The text on the sign-in button, up to 60 characters. Defaults to `Continue with SSO`. |
| **Default role** | The role given to a person added through SSO: `viewer`, `operator` or `admin`. Defaults to `viewer`. `super_admin` cannot be granted this way. |
| **Scopes** | Space- or comma-separated OIDC scopes. `openid` is always included; the default is `openid email profile`. |
| **Allowed email domains** | One hostname per line. Empty accepts any verified email the provider returns. A subdomain of an allowed domain is accepted. |
| **Automatic provisioning** | When on, a verified email with no account gets a new account. When off, an unknown identity is refused and must be invited first. |

Two buttons help before you save:

- **Test discovery** reads the issuer's discovery document and shows the
  authorization, token and JWKS endpoints. It does not save anything.
- **Remove SSO** deletes the configuration. Accounts and memberships created
  through SSO are kept.

### Validation rules

The server rejects a configuration that would not work:

- The issuer must be an `http` or `https` URL. `http` is accepted only for
  `localhost`, `127.0.0.1` and `::1`, for local development.
- With **Enabled** on, the issuer, client ID and client secret are all required.
- The discovery document must carry an `issuer`, `authorization_endpoint`,
  `token_endpoint` and `jwks_uri`, and its `issuer` must match the configured
  issuer exactly (after trimming a trailing slash). A mismatch is refused so
  tokens from one provider cannot be accepted for another.
- Scopes must be space-free tokens. Duplicates are dropped.
- The default role must be `viewer`, `operator` or `admin`.
- Each allowed domain must be a hostname, not a URL or an email address. A
  leading `@` and a trailing dot are stripped.
- The button label is at most 60 characters.

## Sign-in flow

1. On the sign-in page, the person opens **Organisation SSO**, enters the
   organisation ID, and the page asks `GET /v1/auth/sso/{orgId}` whether SSO is
   enabled. The button uses the configured label.
2. **Start.** `GET /v1/auth/sso/{orgId}/start` redirects to the provider. The
   server creates a one-time login state (10-minute lifetime) holding the
   organization, a nonce and a PKCE verifier, and sets an `HttpOnly`,
   `SameSite=Lax` `vyzorix_sso_state` cookie. The authorization request uses
   `response_type=code`, PKCE `S256`, the configured scopes, `state` and `nonce`.
3. **Provider.** The person authenticates at the identity provider.
4. **Callback.** `GET /v1/auth/oidc/callback` must arrive with the same `state`
   as the cookie. The server consumes the state once, reloads the configuration,
   and refuses if SSO is now disabled or the organisation is not active.
5. **Verification.** The server exchanges the code, then verifies the ID token:
   signature against the provider's published keys (`RS256/384/512` or
   `ES256/384/512`), issuer, audience (the client ID), expiry (60-second leeway)
   and nonce. If the ID token has no email, the userinfo endpoint is read.
6. **Account resolution.** The verified email must be present and verified, and
   must pass the allowed-domain list. The identity is matched by
   `(issuer, subject)`, then by verified email. A new account is created only
   when automatic provisioning is on.
7. **Membership.** The person is made a member of the organisation with the
   default role, subject to the rules below.
8. **Session.** The server creates a normal session (recorded with method
   `oidc`), selects the organisation, sets the session cookie, and redirects to
   the app. If a legal document is pending, the next request returns
   `AUTH_CONSENT_REQUIRED`.

A failure anywhere redirects back to `/login?sso_error=<message>` and the sign-in
page shows the message. The console never receives a half-finished session.

### How membership is decided

| Existing membership | Result |
|:--|:--|
| Active | Kept, with its current role. SSO does not downgrade or upgrade it. |
| Suspended | Refused. SSO cannot bypass a suspension an administrator applied. |
| Removed | Reactivated with the SSO default role. |
| None | Added with the SSO default role, unless the organisation is at its member limit. |

The default role can never be `super_admin`; an organisation owner must be
promoted deliberately by another owner.

### Account matching

- A returning identity is found by its stored `(issuer, subject)` pair.
- A first-time identity with a verified email that already has an account is
  linked to that account rather than duplicated.
- With automatic provisioning off, an unmatched identity gets
  "no account is linked to this identity; ask an organisation administrator to
  invite you" and no account is created.

## API

All routes are under `/v1`. The configuration routes require a cookie session
with the stated permission; the sign-in routes are public.

| Method | Path | Permission | Purpose |
|:--|:--|:--|:--|
| `GET` | `/auth/sso/{orgId}` | public | `{ enabled, button_label }` for the sign-in page. A missing configuration returns `enabled: false`. |
| `GET` | `/auth/sso/{orgId}/start` | public | Redirect (307) to the provider. |
| `GET` | `/auth/oidc/callback` | public | Finish sign-in and redirect (307) to the app. |
| `GET` | `/organizations/{id}/sso` | `settings.read` | Read the configuration. Never includes the secret; `has_client_secret` says one is stored. |
| `PUT` | `/organizations/{id}/sso` | `settings.write` | Save the configuration. An empty `client_secret` keeps the stored one. |
| `DELETE` | `/organizations/{id}/sso` | `settings.write` | Delete the configuration. |
| `POST` | `/organizations/{id}/sso/test` | `settings.write` | Run discovery and return the provider endpoints. |

`GET /organizations/{id}/sso` always returns a shape a form can use. When nothing
is configured it returns `configured: false` with the defaults (`scopes`
`["openid","email","profile"]`, `default_role` `viewer`, `auto_provision` true,
`button_label` `Continue with SSO`).

The discovery test returns:

```json
{
  "issuer": "https://id.example.com",
  "authorization_endpoint": "https://id.example.com/authorize",
  "token_endpoint": "https://id.example.com/oauth/token",
  "jwks_uri": "https://id.example.com/.well-known/jwks.json",
  "userinfo_endpoint": "https://id.example.com/userinfo"
}
```

## Security notes

- **The client secret is write-only.** The API never returns it. It is encrypted
  at rest with the same session-derived key as the other reversible secrets, and
  decrypted only in memory for the token exchange.
- **PKCE, state and nonce are always used.** The state is single-use and expires
  after 10 minutes; the browser cookie must match it. A replayed callback cannot
  mint a second session.
- **The issuer must match.** A discovery document whose `issuer` differs from the
  configured value is rejected.
- **A verified email is required.** An unverified email claim is refused.
- **The organisation must be active.** A paused or deleted organisation cannot
  sign people in through SSO, even if its configuration is still stored.
- **MFA is the identity provider's job on this path.** The server does not add a
  local TOTP or passkey challenge to an SSO sign-in; configure MFA at the
  provider. Sensitive actions still ask for step-up afterwards. An SSO account
  with no local factor relies on email proof, or gets `STEP_UP_UNAVAILABLE` when
  email is not configured.
- **Disabled accounts and blocked browsers still apply.** Session creation
  refuses a disabled account or a blocked device fingerprint, whichever way the
  person signed in.
- **Rate limits.** Starting a flow shares the sign-in credential limit. Status,
  callback and discovery-test traffic share a separate budget of 30 requests per
  minute per client, so a burst of callbacks cannot exhaust the password and
  passkey allowance.
- **Audit.** Saving records `org_sso_config_changed` (with `enabled` and
  `issuer`); deleting records `org_sso_config_deleted`.

## Troubleshooting

| Symptom | Likely cause | Fix |
|:--|:--|:--|
| "SSO is not enabled for that organisation" | The configuration is disabled, missing, or the organisation is paused. | Enable it in **Settings → SSO**; check the organisation is active. |
| "The identity provider could not be reached" | The issuer is wrong, unreachable, or returns a discovery document with missing endpoints. | Run **Test discovery**; confirm the issuer is the base URL, not the authorize endpoint. |
| "The identity provider refused the sign-in" | Client ID or secret mismatch, or the callback URL is not registered exactly. | Copy the shown **Callback URL** into the provider's redirect URIs and re-enter the secret. |
| "The identity provider returned an identity that could not be verified" | Signature, issuer, audience, expiry or nonce check failed. | Confirm the client ID matches the token audience and the provider clock is sane. |
| "The identity provider did not return a verified email address" | The provider omits `email` or sets `email_verified` false. | Enable the `email` scope and verify addresses at the provider. |
| "This email domain is not allowed to sign in to this organisation" | The address is outside **Allowed email domains**. | Add the domain, or clear the list to accept any verified email. |
| "No account is linked to this identity" | Automatic provisioning is off and no account matched. | Turn provisioning on, or invite the person first. |
| "Your membership of this organisation is suspended" | An administrator suspended the member. | Reinstate the member; SSO will not override the suspension. |
| "This organisation has reached its member limit" | The member cap is reached. | Raise the limit or remove a member. |
| "The sign-in attempt did not originate in this browser" | The state cookie was missing or did not match, often after a long delay or a cookie-clearing redirect. | Start the flow again from the same browser. |
| "The sign-in attempt expired or was already used" | The 10-minute login state passed, or the callback ran twice. | Start again. |

## Related

- [Accounts, organizations and sharing](accounts.md) — roles, invitations and membership.
- [Account security](security.md) — password, MFA, passkeys, sessions and step-up.
- [Using the console](console.md) — where the SSO tab lives.
- [Error codes](errors.md) — `AUTH_CONSENT_REQUIRED`, `STEP_UP_UNAVAILABLE` and the rest.
