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

# Server notes (Dec 2026)

- A PM2 app named `easyjobfill-prod` (`npm run start:prod` = `next build && next start`)
  was crash-looping and rebuilding the live site's `.next` folder, which broke the site.
  It is **stopped** (`pm2 stop easyjobfill-prod && pm2 save`), not deleted. Do not
  start it while `npm run dev` is serving port 3000. It will be reused when the site
  moves to production mode.
- The Stripe secret key was rotated on 2026-12-20; the old key (in the handover zip) is expired.
- The old SSH key from the handover zip was removed from the main server's
  `/root/.ssh/authorized_keys`. It is **still used** by
  `remote-server-data/scripts/postgresql-remote-server-backup-manager.sh` to copy
  database backups to the backup server, so it is still accepted there. To retire it:
  make a new key for backups, install it on the backup server, update the script, then
  remove the old key from the backup server.
