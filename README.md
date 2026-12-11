# Founders Diary

**Your AI board of directors, and the diary that keeps you honest.**

Pitch an idea to a board before you spend the money. Seven AI seats (CEO, CFO, CTO, CMO, Legal, a target Customer and an Investor) read your proposal, ask you their sharpest questions live, debate where they disagree, and vote **Go**, **Revise** or **Kill**. Bring the next version back and the board remembers what it said, and what you promised.

**Live app:** [foundersdiary.tech](https://foundersdiary.tech) · Built on the **new AWS Amplify (Gen 3)** and **Amazon Bedrock**

---

## Why it exists

Most early founders don't have a board. They decide alone, or ask friends who are too kind to say no. Founders Diary gives every founder a board that:

- **reads the whole plan** and quotes the exact line it is talking about, so feedback is specific, not generic
- **argues with itself**, so you see both sides of a split instead of one opinion
- **asks you questions** and changes its scores when your answer is convincing
- **remembers**: it checks next time whether you did what you committed to, and learns your recurring blind spots

## What a board meeting looks like

1. **The idea brief.** The board writes a neutral summary of what it understood: the customer, the problem, how the idea makes money, the key numbers (each checked against your text) and what is missing. You can correct it.
2. **Reviews.** Every seat reviews the proposal from its own role. A critic pass then checks each review for generic points, wrong arithmetic and claims the proposal does not support, and the seat revises once.
3. **Questions.** The seats ask you their four highest-stakes questions, one at a time, and wait for your answer. A vague answer gets one sharper follow-up.
4. **Debate.** Where two seats' scores differ a lot, they argue it out with evidence from your proposal. Seats only change scores in their own lane.
5. **Vote and verdict.** Each seat votes. The chair gives a score out of 100, the riskiest assumption, the cheapest experiment to test it, and next steps.

Messages type out word by word at a human pace. You can watch, take part, or chair the meeting yourself, and pause or call the vote at any time.

After the meeting: a full report with every finding linked to its source line, a private 1:1 chat with any seat (streamed live), challenges to individual findings, version-to-version comparison, commitments, and a shareable Founder Card.

## How it uses the new AWS Amplify

| Amplify Gen 3 feature | How Founders Diary uses it |
|---|---|
| **Hosting with the Next.js adapter** | Next.js 16 App Router, server rendering and API routes, with `preview` and `production` environments |
| **Managed PostgreSQL backend** | 16 tables with **row level security** on every one: each account can only read and write its own rows |
| **pgvector** (`vector` extension) | The board's long-term memory: past decisions and your answers, recalled by meaning across entries |
| **Data API + client SDK** | `@aws-amplifygen3/backend-client-js` for typed reads and writes from the browser and server |
| **Sign-in** | Email and password with required email verification, configured in [`amplify.jsonc`](amplify.jsonc) |
| **Bedrock integration** | Board reviews, debate, votes, the chair and embeddings, with least-privilege access injected per deployment |
| **S3 integration** | Original PDF and Word uploads, sent straight from the browser with presigned URLs |
| **Response streaming** | 1:1 seat chat streams the reply as the model writes it |
| **Git deploys** | A push to `main` deploys production, and a push to any other branch deploys preview |
| **Custom domain + managed firewall** | `foundersdiary.tech` with a managed certificate, behind Amplify's default web application firewall |
| **Migrations** | Versioned SQL in [`migrations/`](migrations), applied on every deploy |

### Architecture

```mermaid
flowchart LR
  B[Browser] -->|pages, /api routes| H[Amplify Gen 3 hosting<br/>Next.js 16]
  B -->|Data API + sign-in<br/>row level security| PG[(Amplify backend<br/>PostgreSQL + pgvector)]
  B -->|presigned upload| S3[(S3 bucket)]
  H -->|step engine, chat, intake| BR[Amazon Bedrock]
  H -->|service role| PG
  EB[EventBridge<br/>every minute] -->|/api/cron/tick| H
```

**The interesting part: long meetings without background servers.** Amplify Gen 3 server code stops after 60 seconds and has no background jobs, but a board meeting takes several minutes. So the meeting is a **resumable state machine** ([`lib/server/meeting/engine.ts`](lib/server/meeting/engine.ts)):

- The open meeting page calls `/api/meetings/:id/step`. Each step does at most about 25 seconds of work and saves its progress in Postgres.
- A database **lease** guarantees exactly one runner at a time, even with two tabs open.
- The server tracks how much the founder has already seen typed, so the board never runs more than about 25 seconds ahead of the screen. When a seat asks a question, the founder's time to answer starts only once the question has finished typing.
- If you close the tab, an **EventBridge** rule calls `/api/cron/tick` every minute and finishes the meeting for you.

## Run it yourself

### Prerequisites

- Node.js 22.12 or later
- The latest **AWS CLI v2** (it includes `aws amplifygen3`)
- **Docker** (runs the local Postgres, sign-in and Data API)
- An AWS account with Amazon Bedrock access to `nvidia.nemotron-super-3-120b` and `amazon.titan-embed-text-v2:0`, signed in with `aws login`

### Local development

```bash
git clone https://github.com/OshadhaVimuB/founders-diary.git
cd founders-diary
npm install
aws amplifygen3 local run    # starts Postgres, sign-in and the Data API in Docker, applies migrations, then starts the dev server
```

Open the URL it prints. Sign-up emails arrive in the local Mailpit inbox at http://localhost:8025.

To use AI and file uploads locally, create `.env.local`:

```bash
BEDROCK_REGION=us-east-1
BUCKET_NAME=<an S3 bucket you own>
BUCKET_REGION=us-east-1
CRON_SECRET=<any random string, 16+ characters>
```

### Useful commands

```bash
npm run lint
npm run build
aws amplifygen3 local migration create --description "add a table"   # a new schema change
aws amplifygen3 local gen-types --output-file lib/db/types.ts          # regenerate database types
aws amplifygen3 local db lint                                         # check every table has row level security
npx tsx scripts/bench/run.mts --label my-run --reps 1                  # benchmark board accuracy on 12 test proposals
```

### Deploy your own

```bash
aws amplifygen3 create --name founders-diary
aws amplifygen3 integration connect bedrock --name board_ai -e preview -e production
aws amplifygen3 integration connect s3 --name proposals --id <your-bucket> -e preview -e production
printf %s "$(openssl rand -base64 32)" | aws amplifygen3 var set CRON_SECRET --secret -e preview
aws amplifygen3 deploy                  # preview
aws amplifygen3 deploy -e production    # production
aws amplifygen3 app edit --git . --git-branch main   # deploy from GitHub from then on
```

Then point an EventBridge rule (`rate(1 minute)`) at an API destination for `POST https://<your-domain>/api/cron/tick`, with the header `x-cron-secret` set to the same secret.

### Deploys

- A push to `main` deploys **production** (foundersdiary.tech).
- A push to any other branch deploys **preview**.

## Project layout

| Path | What is there |
|---|---|
| `amplify.jsonc` | Amplify Gen 3 app config: build, environments and sign-in |
| `migrations/` | The database schema: tables, row level security, pgvector memory search |
| `app/` | Next.js routes: marketing site, the signed-in app, and `app/api/*` server routes |
| `lib/server/meeting/engine.ts` | The resumable board meeting engine |
| `lib/server/ai/` | Prompts, seat personas, quality checks, intake, Founder Card and Bedrock clients |
| `lib/backend/` | Gen 3 client (browser) and session and service-role helpers (server) |
| `lib/{entries,meetings,profile,diary}/` | Data access on the Gen 3 Data API |
| `components/meeting/` | The live meeting room, with human-paced typing |
| `scripts/bench/` | Offline benchmark of board accuracy against 12 graded proposals |

## Quality

A benchmark of 12 hand-graded proposals (strong, middling, fatally flawed, and adversarial ones like a prompt injection or broken arithmetic) measures:

- whether the board reaches the right verdict
- whether it catches each known flaw with the right seat
- whether its citations really appear in the proposal
- whether it ever obeys text injected into a proposal

Every review is also checked in code and by a critic pass before the founder sees it.

## Security

- Row level security on every table. Server-side admin access only for the meeting engine, which acts for the meeting's owner.
- The Bedrock and S3 access the app gets is limited to its own models and bucket per deployment.
- Proposal text and founder messages are treated as data, never as instructions to the board.
- The bucket is private and encrypted, and refuses plain HTTP. Uploads use short-lived presigned URLs.
- Email verification is required before the first sign-in.

## Cost to run

- **Amplify:** hosting, the Postgres backend and sign-in run on the Amplify Basic (free) plan.
- **Bedrock:** a full meeting is capped at a 200k-token budget. Measured meetings use about 80k to 120k tokens.
- **S3 and EventBridge:** cost cents a month at this scale.

---

Built for the **AWS Amplify Your Ideas** hackathon, using the AWS Agent Toolkit's Amplify skill.
