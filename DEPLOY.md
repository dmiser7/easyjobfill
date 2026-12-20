# Deploying the website

The website (`easyjobfill-website/`) deploys to the Vultr server with the GitHub
Action in `.github/workflows/deploy-website.yml`. The backend and mobile app are
still deployed by hand.

## Running a deploy

GitHub > **Actions** > **Deploy website** > **Run workflow**, then pick:

- **preview**: lists the files that would change on the server. Changes nothing.
- **deploy**: checks that the site builds, backs up the live site, copies the new
  files, restarts the site and checks it answers. If the check fails, the backup
  is restored automatically.
- **rollback**: restores the previous version.

## Automatic deploys

Once you trust it, set the repository variable `AUTO_DEPLOY` to `true`
(Settings > Secrets and variables > Actions > Variables). After that, every merge
into `main` that changes `easyjobfill-website/` deploys by itself.

## On the server

- Live site: `/home/default/easyjobfill-website`, served by `npm run dev` on port 3000
  behind nginx (same as before).
- Staging copy used during deploys: `/home/default/deploy-staging/easyjobfill-website`
- Backups (newest 5 kept): `/home/default/deploy-backups/`
- Files never touched by a deploy: `node_modules/`, `.next/`, `.env*`, `log-*.txt`

## Secrets the workflow needs

Settings > Secrets and variables > Actions > Secrets:

| Secret | Value |
|---|---|
| `DEPLOY_HOST` | The server's IP address |
| `DEPLOY_USER` | `root` (what the existing scripts use) |
| `DEPLOY_SSH_KEY` | Private key of a key pair made only for GitHub deploys |
| `DEPLOY_KNOWN_HOSTS` | Output of `ssh-keyscan -t ed25519 <server-ip>` |

# Deploying the backend

The Java backend (`backend/`) deploys to WildFly with `.github/workflows/deploy-backend.yml`.
It is manual only: GitHub > **Actions** > **Deploy backend** > **Run workflow**:

- **check**: builds the backend and reports the server's Java version, the running
  build, and which secrets are set (names only). Changes nothing that is running.
- **deploy**: backs up the running build, installs the new one, restarts WildFly,
  checks `/api/ping/check_if_server_is_alive`, and rolls back automatically if it fails.
- **rollback**: restores the previous build.

Backups (newest 5): `/home/default/deploy-backups/backend/`.
Secrets: `/etc/easyjobfill/backend.env` (see SECRETS.md).
