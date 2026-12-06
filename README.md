# Founders Diary

Your AI board of directors, and the diary that keeps you honest. Upload a proposal and seven AI board members review it, debate it, vote, and remember what you promised next time.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, Motion. Backend on AWS Amplify Gen 2 (Cognito auth today, Amazon Bedrock later).

## Develop

```bash
npm install
npx ampx sandbox   # deploys your personal backend and writes amplify_outputs.json
npm run dev        # http://localhost:3000
npm run lint
npm run format
npm run build
```

`amplify_outputs.json` is generated and never committed. The first sandbox deploy in a region needs a one-time `npx cdk bootstrap`.
