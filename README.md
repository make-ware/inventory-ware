# Inventory Ware

Inventory Ware is a self-hosted inventory management application designed to help you track your belongings through image-based labeling. You can identify and manage items using either human-provided labels or AI-powered image analysis.

## Project Structure

```
inventory-ware/
├── webapp/                    # Next.js frontend application
│   ├── app/                   # Next.js 16+ app directory
│   ├── components/            # React components (shadcn/ui)
│   ├── lib/                   # Utility functions
│   └── hooks/                 # Custom React hooks
├── shared/                    # Shared types, schemas, and utilities
│   ├── src/
│   │   ├── schemas/          # Zod validation schemas
│   │   ├── types/            # TypeScript type definitions
│   │   ├── utils/            # Utility functions
│   │   └── pocketbase/       # PocketBase client configuration
│   └── dist/                 # Compiled JavaScript (generated)
├── pocketbase/                # PocketBase backend
│   ├── pocketbase*            # PocketBase binary (auto-downloaded)
│   ├── pb_data/              # Database and files (auto-created)
│   └── pb_hooks/             # PocketBase JavaScript hooks
├── cli/                       # `iw` command line interface
│   └── src/
│       ├── commands/         # item / container / image / auth commands
│       └── ...               # config, auth store, output formatting
├── scripts/                   # Setup and utility scripts
└── package.json              # Monorepo configuration
```

## Quick Start

### Prerequisites

- Node.js 22+ 
- Yarn v4 (configured via packageManager)

### Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo>
   cd inventory-ware
   yarn install
   ```

2. **Setup PocketBase:**
   ```bash
   yarn setup
   ```
   This downloads and configures PocketBase for your platform automatically.

3. **Start development servers:**
   ```bash
   yarn dev
   ```
   This starts both Next.js (port 3000) and PocketBase (port 8090) concurrently.

4. **Create PocketBase admin account:**
   ```bash
   yarn pb:admin
   ```
   Follow the prompts to create your admin account, then visit http://localhost:8090/_/

## Available Scripts

### Root Level Commands

- `yarn setup` - Download and setup PocketBase binary
- `yarn dev` - Start both Next.js and PocketBase in development mode
- `yarn build` - Build the shared package and Next.js application for production
- `yarn lint` - Run ESLint on all workspaces
- `yarn lint:fix` - Run ESLint with auto-fix on all workspaces
- `yarn lint:app` - Run ESLint on app workspace only
- `yarn lint:shared` - Run ESLint on shared workspace only
- `yarn clean` - Clean build artifacts and PocketBase data
- `yarn install:all` - Install all dependencies
- `yarn typegen` - Generate TypeScript types from PocketBase schema
- `yarn benchmark` - Score the AI image analysis against the committed cases (see [benchmark/README.md](benchmark/README.md))

### PocketBase Commands

- `yarn pb:dev` - Start PocketBase in development mode (auto-restart)
- `yarn pb:serve` - Start PocketBase in production mode
- `yarn pb:admin` - Create/manage admin accounts

### Next.js Commands

- `yarn lint:app` - Run ESLint on Next.js app (recommended)
- `yarn workspace webapp dev` - Start Next.js dev server only
- `yarn workspace webapp build` - Build Next.js app

### Shared Package Commands

- `yarn lint:shared` - Run ESLint on shared package (recommended)
- `yarn workspace shared build` - Build shared TypeScript package
- `yarn workspace shared dev` - Watch mode for shared package
- `yarn workspace shared typegen` - Generate types from PocketBase schema
- `yarn workspace shared migrate:generate` - Generate database migration
- `yarn workspace shared migrate:status` - Check migration status

### CLI Commands (`iw`)

The `cli` workspace provides `iw`, which talks to PocketBase through the same
shared mutators the webapp uses.

```bash
yarn workspace @project/shared build   # required first
yarn workspace @project/cli build
node cli/dist/cli.js --help

yarn workspace @project/cli test       # run CLI tests
yarn workspace @project/cli bundle     # standalone single-file build
```

Common usage:

```bash
iw login                          # cache a session token
iw item list --json | jq          # list items, machine readable
iw item create --label Drill --functional Tools \
  --specific "Power Tools" --type Drill
iw container items <id>           # what's inside a container
iw image upload photo.jpg --analyze   # upload + AI analysis
```

Released versions ship as a standalone build attached to each GitHub release,
and via `brew install make-ware/tap/iw`. See [cli/README.md](./cli/README.md)
for configuration, exit codes, and the full command reference.

## Configuration

### ESLint

The monorepo uses a centralized ESLint configuration (`eslint.config.mjs`) that:
- Supports TypeScript across all workspaces
- Provides React/Next.js specific rules for the app workspace
- Allows console usage in the shared workspace
- Handles browser and Node.js globals appropriately

Run linting commands:
```bash
yarn lint          # Lint all workspaces
yarn lint:fix      # Auto-fix issues across all workspaces
yarn lint:app      # Lint only the Next.js app
yarn lint:shared   # Lint only the shared package
```

### PocketBase

- **Admin UI:** http://localhost:8090/_/
- **API Base:** http://localhost:8090/api/
- **Data Directory:** `./pocketbase/pb_data/`
- **Hooks Directory:** `./pocketbase/pb_hooks/`

### AI Provider

Image analysis runs against OpenAI or Google Gemini. Set the API key for the one
you want in `.env`:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Use OpenAI. Default model `gpt-5.4-2026-03-05`. |
| `GEMINI_API_KEY` | Use Google Gemini. Default model `gemini-3.5-flash`. |
| `AI_PROVIDER` | `openai` or `google`. Only needed when both keys are set. |
| `AI_MODEL` | Override the model for the active provider. |
| `AI_BASE_URL` | Point at a compatible endpoint (proxy, Azure, local server). |
| `AI_EXPERIMENTAL_MODE` | `true`/`1`/`yes`/`on` enables the experimental `searchCategories` tool-calling loop. Off by default; costs extra tokens per analysis. |
| `AI_ESTIMATE_VALUE` | `true`/`1`/`yes`/`on` asks the model for a rough value guess during analysis, saved to the item's `estimatedValue` (the suggested value; a re-analysis may overwrite it). Off by default. It never writes `itemValue`, the authoritative value you enter yourself. |

If exactly one key is present that provider is selected automatically. An
unusable `AI_MODEL` falls back to the provider default with a warning; with no
key configured the app runs normally but the AI routes return
`503 AI_NOT_CONFIGURED`. `OPENAI_MODEL` and `OPENAI_BASE_URL` remain supported
as legacy aliases.

Prompt changes are measured with `yarn benchmark`, which runs the production
analysis path over the committed cases in `benchmark/cases/` and writes a scored
per-model report to `benchmark/results/`. See [benchmark/README.md](benchmark/README.md).

### Next.js

- **Dev Server:** http://localhost:3000
- **Built with:** App Router, TypeScript, Tailwind CSS, shadcn/ui
- **Components:** Pre-configured with shadcn/ui component library

## Development Workflow

1. **Backend Development:**
   - Modify database schema via PocketBase Admin UI
   - Add custom logic in `./pocketbase/pb_hooks/main.pb.js`
   - Use PocketBase's built-in auth, file storage, and real-time features

2. **Frontend Development:**
   - Build React components in `./webapp/components/`
   - Create pages in `./webapp/app/`
   - Use mutators from `@project/shared` for all PocketBase data operations
   - All PocketBase operations are client-side only (no SSR)

3. **Full-Stack Features:**
   - Authentication (built into PocketBase)
   - File uploads and storage
   - Real-time subscriptions
   - Custom business logic via hooks

## Tech Stack

### Frontend (Next.js)
- **Framework:** Next.js 16+ with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Components:** shadcn/ui (Radix UI primitives)
- **Forms:** React Hook Form + Zod validation
- **Icons:** Lucide React

### Backend (PocketBase)
- **Database:** SQLite (built-in)
- **Auth:** Multi-provider authentication
- **API:** Auto-generated REST + Real-time
- **Admin:** Web-based admin dashboard
- **Hooks:** JavaScript/TypeScript custom logic

### Development
- **Package Manager:** Yarn v4 with workspaces
- **Monorepo:** Yarn workspaces
- **Linting:** ESLint
- **Concurrent:** Run multiple services simultaneously

## Connecting Frontend to Backend

### Important: Use Mutators for All Data Operations

All PocketBase data operations should use mutators, not direct PocketBase SDK calls. Mutators provide:
- Type-safe data access
- Automatic validation
- Consistent error handling
- Built-in filtering, sorting, and expansion options

See the [Shared Package README](./shared/README.md) for mutator documentation.

### Important: Client-Side Only (No SSR)

This project does NOT use Server-Side Rendering (SSR) for PocketBase data. All PocketBase operations are performed client-side only. This avoids security issues with shared SDK instances and simplifies the architecture.

See [PB_SSR.md](./docs/PB_SSR.md) for detailed information about why SSR is not recommended.

### Using the Shared Package

The monorepo includes a shared workspace with:
- **Mutators**: Type-safe data access classes (use these for all data operations)
- **Schemas**: Zod validation schemas
- **Types**: TypeScript type definitions
- **Migrations**: Database migration generation

```typescript
// In your Next.js app - Use mutators for data operations
import { UserMutator } from '@project/shared';
import { pb } from '@/lib/pocketbase'; // Client-side PocketBase instance

// Create a mutator instance
const userMutator = new UserMutator(pb);

// Type-safe data operations
const user = await userMutator.getById('user-id');
const users = await userMutator.getList(1, 10);
const newUser = await userMutator.create({ email, password });
```

### Database Migrations

The `shared` workspace can generate migrations for PocketBase schema changes:

```bash
# Generate a migration from schema changes
yarn workspace shared migrate:generate

# Check migration status
yarn workspace shared migrate:status
```

## Adding New Features

### Backend (PocketBase)
1. Create collections via Admin UI
2. Set up relations and validation rules
3. Add custom hooks in `pb_hooks/main.pb.js`

### Frontend (Next.js)
1. Create API functions in `lib/`
2. Build components in `components/`
3. Add pages in `app/`

## Deployment

### PocketBase
- Deploy binary to your server
- Set environment variables for production
- Configure domain and SSL

### Next.js
- Build: `yarn build`
- Deploy to your preferred platform
- Update API URLs for production

## Contributing

**[Open an issue](https://github.com/make-ware/inventory-ware/issues/new) first** — for bug reports *and* for new feature requests —
before starting work on a pull request. New issues are monitored daily, so
you'll usually get a response quickly. Agreeing on the problem and the approach
in the issue avoids spending time on a PR that doesn't fit the project's
direction.

Once the issue is discussed:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `yarn precommit` (format, lint, typecheck and tests) and test locally with `yarn dev`
5. Submit a pull request that references the issue (e.g. `Closes #123`), with a
   [Conventional Commit](https://www.conventionalcommits.org/) title such as
   `feat(items): …` or `fix(print): …` — PRs are squash-merged and the title
   becomes the changelog entry

## License

MIT License - see LICENSE file for details

---

**Happy coding!**