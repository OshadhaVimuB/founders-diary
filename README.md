# Founders Diary

Your AI board of directors, and the diary that keeps you honest. Upload a proposal and seven AI board members review it, debate it, vote, and remember what you promised next time.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, Motion, on **AWS Amplify Gen 3**:

- **Hosting:** the Next.js adapter, preview and production environments, managed firewall, rollback.
- **Backend:** managed PostgreSQL 17 with row level security, the Data API (`@aws-amplifygen3/backend-client-js`) and pgvector for the board's memory.
- **Sign-in:** email and password with required email verification (`backend.auth` in `amplify.jsonc`).
- **Integrations:** Amazon Bedrock (board models and embeddings) and Amazon S3 (original uploads).
- **Board meetings:** a resumable step engine (`lib/server/meeting/engine.ts`). The open meeting page drives it, and an EventBridge schedule calls `/api/cron/tick` to finish meetings with no tab open.

## Develop

Needs the latest AWS CLI v2 (`aws amplifygen3`), Docker, and Node 22.12 or later.

```bash
npm install
aws amplifygen3 local run   # Postgres, sign-in and the Data API in Docker, then the dev server
npm run lint
npm run build
```

Schema changes are new files in `migrations/` (`aws amplifygen3 local migration create --description "..."`). Regenerate types with `aws amplifygen3 local gen-types --output-file lib/db/types.ts`.

For local file uploads and AI calls, put `BUCKET_NAME`, `BUCKET_REGION`, `BEDROCK_REGION` and `CRON_SECRET` in `.env.local`. Your AWS login supplies the credentials.

## Deploy

Deploys run from GitHub through the Amplify Gen 3 Git connection:

- A push to `main` deploys **production** (foundersdiary.tech).
- A push to any other branch, or a pull request, deploys **preview**.

A manual deploy from your machine still works: `aws amplifygen3 deploy` (preview) or `aws amplifygen3 deploy -e production`.
