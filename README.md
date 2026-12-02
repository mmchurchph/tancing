## Tancing

The admin dashboard for the Constantina app. It reviews Constantina's approval requests and manages admins, officiants (including the church minister), and audit logs.

---

### Setup

Requires Node 26 (see `.nvmrc`) and Yarn 1.

The shared `@mmchurchph/*` packages ([Costan](https://github.com/mmchurchph/costan)) are installed from GitHub Packages, so set a GitHub token with `read:packages` first:

```bash
export COSTAN_CLIENT_TOKEN=<github-token>
nvm use
yarn install
```

Create `.env.local` with:

| Variable                            | Purpose                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------ |
| `MONGODB_URI`                       | MongoDB connection string (the same database Constantina uses)                             |
| `ADMIN_CODE_SECRET`                 | Key for hashing admin codes. Must match Constantina's; changing it invalidates every code. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key                                                                      |
| `CLERK_SECRET_KEY`                  | Clerk secret key                                                                           |

---

### Development

```bash
yarn dev                # Start the dev server
yarn build              # Production build
yarn lint               # ESLint
npx prettier --check .  # Check formatting
```
