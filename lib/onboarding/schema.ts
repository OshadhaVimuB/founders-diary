import { z } from "zod";

// Answer options for onboarding steps 1 to 4 (plan.md 3.0)
export const options = {
  role: [
    "Founder",
    "Co-founder",
    "Product manager",
    "Student",
    "Small business owner",
    "Employee",
    "Other",
  ],
  background: [
    "Technical",
    "Business",
    "Design",
    "Finance",
    "Marketing",
    "Other",
  ],
  sector: [
    "SaaS",
    "Fintech",
    "Health",
    "Education",
    "E-commerce",
    "Hospitality",
    "Manufacturing",
    "Social impact",
    "Other",
  ],
  companyStage: [
    "Idea",
    "MVP",
    "Early revenue",
    "Growth",
    "Established business",
  ],
  teamRolesCovered: [
    "Tech",
    "Sales",
    "Finance",
    "Legal",
    "Marketing",
    "Design",
  ],
  businessModel: ["B2B", "B2C", "Marketplace", "Subscription", "Services"],
  goals: [
    "Validate ideas",
    "Prepare a pitch",
    "Raise funding",
    "Get internal approval",
    "Plan growth",
  ],
  defaultStrictness: [
    { value: "mentor", label: "Mentor", hint: "Supportive, explains why" },
    { value: "balanced", label: "Balanced", hint: "Direct and fair" },
    { value: "shark", label: "Shark Tank", hint: "Harsh, no padding" },
  ],
  detailLevel: [
    { value: "quick", label: "Quick summary" },
    { value: "deep", label: "Deep analysis" },
  ],
  jargonLevel: [
    { value: "plain", label: "Plain language" },
    { value: "industry", label: "Industry jargon" },
  ],
} as const;

const text = (max: number) => z.string().trim().max(max);

export const profileSchema = z.object({
  name: text(80).min(1, "Add a name the board can use"),
  role: z.string().min(1, "Pick your role"),
  background: z.string().min(1, "Pick your background"),
  experienceYears: z.coerce
    .number({ message: "Enter a number" })
    .int()
    .min(0, "Use 0 or more")
    .max(60, "Use 60 or fewer"),
  isRepeatFounder: z.boolean(),
  regions: text(200),
  sector: z.string().min(1, "Pick a sector"),
  companyStage: z.string().min(1, "Pick a stage"),
  teamSize: z.coerce
    .number({ message: "Enter a number" })
    .int()
    .min(1, "Count yourself, so at least 1")
    .max(10000),
  teamRolesCovered: z.array(z.string()),
  businessModel: z.string().min(1, "Pick a business model"),
  goals: z.array(z.string()).min(1, "Pick at least one"),
  mainChallenge: text(600),
  successDefinition: text(600),
  defaultStrictness: z.enum(["mentor", "balanced", "shark"]),
  detailLevel: z.enum(["quick", "deep"]),
  jargonLevel: z.enum(["plain", "industry"]),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const emptyProfile: ProfileInput = {
  name: "",
  role: "",
  background: "",
  experienceYears: 0,
  isRepeatFounder: false,
  regions: "",
  sector: "",
  companyStage: "",
  teamSize: 1,
  teamRolesCovered: [],
  businessModel: "",
  goals: [],
  mainChallenge: "",
  successDefinition: "",
  defaultStrictness: "balanced",
  detailLevel: "quick",
  jargonLevel: "plain",
};

// Fields validated on each onboarding step
export const stepFields: (keyof ProfileInput)[][] = [
  [
    "name",
    "role",
    "background",
    "experienceYears",
    "isRepeatFounder",
    "regions",
  ],
  ["sector", "companyStage", "teamSize", "teamRolesCovered", "businessModel"],
  ["goals", "mainChallenge", "successDefinition"],
  ["defaultStrictness", "detailLevel", "jargonLevel"],
];

// One-screen onboarding: five quick picks, the rest asked later
export const quickSchema = z.object({
  name: text(80).min(1, "Add your name so the board knows who you are"),
  companyStage: z.string().min(1, "Pick your stage"),
  sector: z.string(),
  teamRolesCovered: z.array(z.string()),
  defaultStrictness: z.enum(["mentor", "balanced", "shark"]),
});

export type QuickInput = z.infer<typeof quickSchema>;

export const quickSectors = [
  "SaaS",
  "Fintech",
  "Health",
  "Education",
  "E-commerce",
];
