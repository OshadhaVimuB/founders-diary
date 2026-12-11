import { type ClientSchema, a, defineData } from "@aws-amplify/backend";
import { boardChat } from "../functions/board-chat/resource";
import { founderCard } from "../functions/founder-card/resource";
import { intake } from "../functions/intake/resource";
import { orchestrator } from "../functions/orchestrator/resource";

const schema = a
  .schema({
    Strictness: a.enum(["mentor", "balanced", "shark"]),
    DetailLevel: a.enum(["quick", "deep"]),
    JargonLevel: a.enum(["plain", "industry"]),
    VoteDecision: a.enum(["go", "revise", "kill"]),

    FounderProfile: a
      .model({
        name: a.string(),
        role: a.string(),
        background: a.string(),
        experienceYears: a.integer(),
        isRepeatFounder: a.boolean(),
        sector: a.string(),
        companyStage: a.string(),
        teamSize: a.integer(),
        teamRolesCovered: a.string().array(),
        businessModel: a.string(),
        regions: a.string().array(),
        goals: a.string().array(),
        mainChallenge: a.string(),
        successDefinition: a.string(),
        defaultStrictness: a.ref("Strictness"),
        detailLevel: a.ref("DetailLevel"),
        jargonLevel: a.ref("JargonLevel"),
        archetype: a.string(),
        strengths: a.string().array(),
        // [{ text, status: "hypothesis" | "confirmed" }]
        blindSpots: a.json(),
        recurringRisks: a.string().array(),
        recommendedSeats: a.string().array(),
        summary: a.string(),
        onboardingCompleted: a.boolean().default(false),
      })
      .authorization((allow) => [allow.owner()]),

    FounderCard: a
      .model({
        founderNumber: a.integer(),
        archetype: a.string(),
        theme: a.string(),
        avatarKey: a.string(),
        seed: a.string(),
        // { vision, build, money, market, hustle, resilience }
        stats: a.json(),
        rarity: a.enum(["common", "rare", "epic", "legendary"]),
        signatureMove: a.string(),
        kryptonite: a.string(),
        favouriteSeat: a.string(),
        toughestSeat: a.string(),
        badges: a.string().array(),
        isPublic: a.boolean().default(false),
        visibleFields: a.string().array(),
        imageKey: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    Entry: a
      .model({
        title: a.string().required(),
        category: a.string(),
        stage: a.string(),
        contextForm: a.json(),
        status: a.enum([
          "draft",
          "gapCheck",
          "ready",
          "meeting",
          "reported",
          "archived",
        ]),
        currentVersionId: a.id(),
        versions: a.hasMany("ProposalVersion", "entryId"),
        boardConfig: a.hasOne("BoardConfig", "entryId"),
        commitments: a.hasMany("Commitment", "entryId"),
      })
      .authorization((allow) => [allow.owner()]),

    ProposalVersion: a
      .model({
        entryId: a.id().required(),
        entry: a.belongsTo("Entry", "entryId"),
        versionNumber: a.integer().required(),
        sourceType: a.enum(["upload", "text"]),
        s3Key: a.string(),
        fileName: a.string(),
        // Tiptap HTML for written proposals, so they can be edited again
        richText: a.string(),
        extractedText: a.string(),
        wordCount: a.integer(),
        // [{ id, heading, lines: [{ id, text }] }] for citations
        sections: a.json(),
        // One-time summary for long documents
        summary: a.string(),
        // [{ id, title, why, question, severity, seatId, answer }]
        gaps: a.json(),
        diffFromPrevious: a.json(),
        reviews: a.hasMany("SeatReview", "versionId"),
        meetings: a.hasMany("Meeting", "versionId"),
        votes: a.hasMany("Vote", "versionId"),
        reports: a.hasMany("BoardReport", "versionId"),
      })
      .authorization((allow) => [allow.owner()]),

    BoardConfig: a
      .model({
        entryId: a.id().required(),
        entry: a.belongsTo("Entry", "entryId"),
        seats: a.string().array(),
        strictness: a.ref("Strictness"),
      })
      .authorization((allow) => [allow.owner()]),

    // Custom seats only; default seats live in lib/seats.ts
    Seat: a
      .model({
        name: a.string().required(),
        role: a.string(),
        priorities: a.string().array(),
        tone: a.string(),
        isCustom: a.boolean().default(true),
      })
      .authorization((allow) => [allow.owner()]),

    SeatReview: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        versionId: a.id().required(),
        version: a.belongsTo("ProposalVersion", "versionId"),
        meetingId: a.id(),
        seatId: a.string().required(),
        summary: a.string(),
        // Live scores; changed by debate and founder answers
        scores: a.json(),
        initialScores: a.json(),
        swot: a.json(),
        risks: a.json(),
        issues: a.json(),
        questions: a.json(),
        recommendations: a.json(),
      })
      .authorization((allow) => [allow.owner()]),

    Meeting: a
      .model({
        versionId: a.id().required(),
        version: a.belongsTo("ProposalVersion", "versionId"),
        entryId: a.id(),
        mode: a.enum(["observer", "participant", "chair"]),
        // Founder controls: running, paused, voting (vote now), done
        state: a.enum(["running", "paused", "voting", "done"]),
        stage: a.enum([
          "queued",
          "reviewing",
          "questioning",
          "debating",
          "voting",
          "chairing",
          "done",
          "failed",
        ]),
        // Seat id about to speak, for the typing indicator
        currentSpeaker: a.string(),
        // Disagreements found after reviews: [{ id, dimension, high, low, gap, status }]
        agenda: a.json(),
        // How the board understood the idea, written before the reviews
        brief: a.json(),
        // Chair mode: the topic id the founder picked next
        nextTopic: a.string(),
        error: a.string(),
        founderInterjections: a.integer().default(0),
        tokensIn: a.integer(),
        tokensOut: a.integer(),
        modelCalls: a.integer(),
        messages: a.hasMany("DebateMessage", "meetingId"),
      })
      .authorization((allow) => [allow.owner()]),

    DebateMessage: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        meetingId: a.id().required(),
        meeting: a.belongsTo("Meeting", "meetingId"),
        versionId: a.id(),
        authorType: a.enum(["seat", "founder", "moderator"]),
        // opening, debate, reply, question, vote, chair, system
        kind: a.string(),
        topic: a.string(),
        seatId: a.string(),
        mentions: a.string().array(),
        reaction: a.string(),
        replyToId: a.id(),
        content: a.string().required(),
        scoreChanges: a.json(),
        turn: a.integer(),
      })
      .authorization((allow) => [allow.owner()]),

    Vote: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        versionId: a.id().required(),
        version: a.belongsTo("ProposalVersion", "versionId"),
        meetingId: a.id(),
        seatId: a.string().required(),
        decision: a.ref("VoteDecision"),
        reason: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    BoardReport: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        versionId: a.id().required(),
        version: a.belongsTo("ProposalVersion", "versionId"),
        meetingId: a.id(),
        verdict: a.enum(["go", "revise", "kill"]),
        chairSummary: a.string(),
        dimensionScores: a.json(),
        // { [seatId]: { market, feasibility, ... } } after the debate
        seatScores: a.json(),
        overallScore: a.integer(),
        recommendations: a.json(),
        riskiestAssumption: a.string(),
        experiment: a.string(),
        findings: a.hasMany("Finding", "reportId"),
      })
      .authorization((allow) => [allow.owner()]),

    Finding: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        reportId: a.id().required(),
        report: a.belongsTo("BoardReport", "reportId"),
        type: a.enum(["strength", "weakness", "opportunity", "threat"]),
        text: a.string().required(),
        evidence: a.json(),
        confidence: a.enum(["high", "medium", "low"]),
        seatId: a.string(),
        rating: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    Challenge: a
      .model({
        findingId: a.id().required(),
        seatId: a.string(),
        founderArgument: a.string().required(),
        seatResponse: a.string(),
        // defend | soften | withdraw
        outcome: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    ProfileChange: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        field: a.string().required(),
        oldValue: a.string(),
        newValue: a.string(),
        // onboarding | entry | feedback | outcome | user edit
        source: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    Commitment: a
      .model({
        entryId: a.id().required(),
        entry: a.belongsTo("Entry", "entryId"),
        recommendationId: a.string(),
        text: a.string().required(),
        status: a.enum(["open", "kept", "dropped"]),
        checkedInVersionId: a.id(),
      })
      .authorization((allow) => [allow.owner()]),

    MemoryChunk: a
      .model({
        // Explicit so the orchestrator can write records for the founder
        owner: a.string(),
        sourceType: a.string().required(),
        sourceId: a.id(),
        text: a.string().required(),
        // Embedding vector as JSON, searched in the orchestrator
        embeddingRef: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    LearnedRule: a
      .model({
        seatId: a.string().required(),
        category: a.string(),
        ruleText: a.string().required(),
        sourceType: a.string(),
      })
      .authorization((allow) => [allow.owner()]),

    FounderCardDraft: a.customType({
      archetype: a.string(),
      archetypeTitle: a.string(),
      strengths: a.string().array(),
      blindSpots: a.string().array(),
      recommendedSeats: a.string().array(),
      strictness: a.string(),
      vision: a.integer(),
      build: a.integer(),
      money: a.integer(),
      market: a.integer(),
      hustle: a.integer(),
      resilience: a.integer(),
      signatureMove: a.string(),
      kryptonite: a.string(),
      summary: a.string(),
    }),

    IntakeGap: a.customType({
      id: a.string(),
      title: a.string(),
      why: a.string(),
      question: a.string(),
      severity: a.string(),
      seatId: a.string(),
    }),

    IntakeResult: a.customType({
      category: a.string(),
      sections: a.json(),
      wordCount: a.integer(),
      summary: a.string(),
      gaps: a.ref("IntakeGap").array(),
    }),

    // Guesses the entry category from the start of the proposal
    classifyProposal: a
      .mutation()
      .arguments({ text: a.string().required() })
      .returns(a.string())
      .handler(a.handler.function(intake))
      .authorization((allow) => [allow.authenticated()]),

    // Sections, line ids, summary for long text, and the gap check
    runIntake: a
      .mutation()
      .arguments({
        text: a.string().required(),
        title: a.string().required(),
        category: a.string().required(),
        context: a.string(),
        profile: a.string(),
      })
      .returns(a.ref("IntakeResult"))
      .handler(a.handler.function(intake))
      .authorization((allow) => [allow.authenticated()]),

    // Runs a board meeting in the background; the client creates the Meeting first
    runBoardMeeting: a
      .mutation()
      .arguments({ meetingId: a.id().required() })
      .handler(a.handler.function(orchestrator).async())
      .authorization((allow) => [allow.authenticated()]),

    // 1:1 seat chat, report question answers and finding challenges
    boardChat: a
      .mutation()
      .arguments({
        mode: a.string().required(),
        seatId: a.string().required(),
        message: a.string().required(),
        context: a.string().required(),
      })
      .returns(a.string())
      .handler(a.handler.function(boardChat))
      .authorization((allow) => [allow.authenticated()]),

    // Drafts the Founder Card with the small model (amplify/shared/models.ts)
    generateFounderCard: a
      .mutation()
      .arguments({ profile: a.string().required() })
      .returns(a.ref("FounderCardDraft"))
      .handler(a.handler.function(founderCard))
      .authorization((allow) => [allow.authenticated()]),
  })
  // The orchestrator writes meeting data on the founder's behalf
  .authorization((allow) => [allow.resource(orchestrator)]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: "userPool" },
});
