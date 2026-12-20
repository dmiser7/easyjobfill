# Secrets and configuration

Passwords, API keys, SSH keys and SSL private keys are **not** stored in this
repository. Keep them on the server and in a password manager.

## Backend (WildFly) environment variables

The backend reads these with `Secrets.get(...)` (see
`backend/ejb/src/main/java/com/easyjobfill/backend/base/Secrets.java`).
On the server they live in `/etc/easyjobfill/backend.env` (owner `root:default`,
mode `640`), one line each, for example `export EJF_STRIPE_API_SECRET='sk_live_...'`.
The "Deploy backend" GitHub Action adds a line to `/opt/wildfly/bin/standalone.conf`
that loads this file when WildFly starts, and refuses to deploy if any are missing.
After changing a value, run "Deploy backend" (deploy) or restart WildFly so it is picked up.

| Variable | Used for |
|---|---|
| `EJF_STRIPE_API_SECRET` | Stripe secret API key |
| `EJF_NOTIFICATIONS_EMAIL_PASSWORD` | Password of the notifications email account |
| `EJF_ENDPOINT_GENERAL_SECRET_KEY` | General endpoint authentication key |
| `EJF_ADMIN_AUTHENTICATION_KEY` | Admin authentication key |
| `EJF_AGREEMENTS_ENDPOINT_KEY` | Agreements endpoint authorization key |

Each can also be passed as a Java system property (`-DNAME=value`).

## Scripts

| Variable | Used for |
|---|---|
| `EJF_DB_PUBLIC_PASSWORD` | Password of the public PostgreSQL user (`scripts/constants`) |

## Files kept outside the repository

- SSH key for the server (`easyjobfill_id_ed25519`)
- SSL certificate private keys for nginx
- Google service account key (`easyjobfill-google-service-account-key.json`)
- Stripe backup code
