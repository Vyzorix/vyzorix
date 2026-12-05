# Deploy credentials and secrets

Two credentials sit beside a deploy. A **deploy credential** lets a pipeline deploy
without a person's session. A **secret** carries a value to an app without putting it in
the manifest or the signed config.

## Deploy credentials

A deploy credential is a device-scoped token for CI. It authenticates as a deploy
principal, not as a member, so a pipeline does not need anyone's password or personal key.

### Mint one

In the console, open the device and create a deploy credential. The API is:

```text
POST /v1/deploy/{device}/credentials
```

The plaintext token is returned **once**. After that, only its metadata exists.

### Use it

```bash
vyzorix login --server https://your-server \
  --deploy-credential "$VYZORIX_DEPLOY_CREDENTIAL"

vyzorix deploy --device DEV
```

The CLI also reads `VYZORIX_DEPLOY_CREDENTIAL` directly.

### Scope and lifecycle

- **One device.** The credential can deploy to that device and nothing else.
- **Revocable.** List with `GET /v1/deploy/{device}/credentials`, revoke with
  `DELETE /v1/deploy/{device}/credentials/{id}`.
- **Rotatable.** Mint a new one, switch the pipeline, revoke the old one.
- **Audited.** Every deploy records which credential asked for it.

If a credential leaks, the blast radius is one device's deploy path. Revoke it and mint
a new one.

## Secrets

A manifest names the secrets an app needs; it never contains their values:

```toml
[app.secrets]
DATABASE_URL = ""
```

Every value is the empty string on purpose. The value is set separately.

### Set, list and remove

```bash
vyzorix secrets set   --device DEV <app> DATABASE_URL=postgres://…
vyzorix secrets list  --device DEV <app>
vyzorix secrets unset --device DEV <app> DATABASE_URL
```

The server encrypts each value to the **device's** key before storing it. The plaintext
does not exist at rest on the server, and no `GET` returns it.

### Delivery

When the device applies a config that names a secret, it fetches the ciphertext over its
signed channel and decrypts it locally. A secret is never written into the signed config,
the manifest or the deploy log.

### Rotation

Set the new value with the same key. The next deploy bumps the app's secret generation
and the device fetches the new ciphertext. Because the value is encrypted to that device,
rotating for two devices is two `secrets set` calls — by design.

### Limits

- A secret belongs to one device. It cannot be read by another.
- There is no recovery of a value encrypted to a key that no longer exists; set it again.
- A value is never shown again, by any screen or endpoint.

## Related

- [Deploying an application](deploy.md) — where the credential and secrets are used.
- [The `vyzorix.toml` manifest](manifest.md) — `[app.secrets]` and `[[app.artifact]]`.
- [Personal API keys](api-keys.md) and [API access](api-access.md) — the other two
  credential types, for people and service accounts.
