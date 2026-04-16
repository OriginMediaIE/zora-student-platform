import type {
  AvatarConfig,
  Module,
  SocietyEvent,
  StudyPlan,
  TimetableEvent,
  Topic,
  User,
  WellbeingState,
} from "./types";

export const STUDENT_NAME = "Alex";

export const INITIAL_AVATAR: AvatarConfig = {
  hatColour: "#ffaaf7",
  hatStyle: "cap",
  headColour: "#ffd7b5",
  torsoColour: "#00fbfb",
  legsColour: "#353437",
  accessory: "glasses",
};

export const INITIAL_USER: User = {
  name: STUDENT_NAME,
  xp: 240,
  streakDays: 5,
  avatar: INITIAL_AVATAR,
};

const regressionPlan: StudyPlan = {
  summary: "Focused week on regression fundamentals — build intuition first, then practice on the dataset.",
  milestones: [
    { id: "m1", title: "Understand simple linear regression", steps: ["Skim Lecture 3 slides (15 min)", "Write out the OLS formula in your own words", "Sketch a scatter plot with a best-fit line"], estMinutes: 45, priority: "high", done: false },
    { id: "m2", title: "Diagnose multicollinearity", steps: ["Read the VIF section", "Compute VIF on the sample dataset", "Note which predictors are correlated"], estMinutes: 40, priority: "medium", done: false },
    { id: "m3", title: "Practice interpreting coefficients", steps: ["Pick 3 outputs from Lecture 4", "Write a one-sentence interpretation for each"], estMinutes: 30, priority: "medium", done: false },
  ],
};

const vizPlan: StudyPlan = {
  summary: "Short sessions on grammar of graphics, then apply to one chart remake.",
  milestones: [
    { id: "m1", title: "Grammar of Graphics refresher", steps: ["Read Ch. 1 of the notes", "List the 5 components aloud"], estMinutes: 30, priority: "high", done: false },
    { id: "m2", title: "Remake one misleading chart", steps: ["Pick the pie chart in the exemplar pack", "Redraw as a bar chart"], estMinutes: 35, priority: "medium", done: false },
  ],
};

const econPlan: StudyPlan = {
  summary: "Elasticity drills + one short essay outline on market failure.",
  milestones: [
    { id: "m1", title: "Price elasticity calculations", steps: ["Work through 4 examples", "Check against answer sheet"], estMinutes: 30, priority: "high", done: false },
    { id: "m2", title: "Essay outline on externalities", steps: ["Pick a real example", "Write 5-bullet outline with a policy stance"], estMinutes: 25, priority: "medium", done: false },
  ],
};

const regressionTopics: Topic[] = [
  { id: "t1", title: "Linear Basics", summary: "The shape of a line, y = mx + c, and why regression starts here.", order: 1, prereqIds: [], status: "complete", xpReward: 40, relatedFileIds: ["f1"] },
  { id: "t2", title: "OLS Methods", summary: "Ordinary Least Squares: how we find the line of best fit.", order: 2, prereqIds: ["t1"], status: "complete", xpReward: 50, relatedFileIds: ["f1"] },
  { id: "t3", title: "Multi-Variate Regression", summary: "Moving beyond one predictor — partial effects and coefficients.", order: 3, prereqIds: ["t2"], status: "active", xpReward: 60, relatedFileIds: ["f1", "f2"] },
  { id: "t4", title: "Regression Assumptions", summary: "Linearity, independence, homoscedasticity, normal residuals.", order: 4, prereqIds: ["t3"], status: "locked", xpReward: 60, relatedFileIds: ["f2", "f3"] },
  { id: "t5", title: "Multicollinearity & VIF", summary: "When predictors overlap — and how to detect and treat it.", order: 5, prereqIds: ["t4"], status: "locked", xpReward: 70, relatedFileIds: ["f2", "f3"] },
];

const vizTopics: Topic[] = [
  { id: "v1", title: "Grammar of Graphics", summary: "The five components of every statistical chart.", order: 1, prereqIds: [], status: "active", xpReward: 40, relatedFileIds: ["fv1"] },
  { id: "v2", title: "Encodings", summary: "Position, colour, size — what humans actually decode well.", order: 2, prereqIds: ["v1"], status: "locked", xpReward: 50, relatedFileIds: ["fv1", "fv2"] },
  { id: "v3", title: "Dashboards", summary: "Hierarchy, density, and the signal-to-noise ratio.", order: 3, prereqIds: ["v2"], status: "locked", xpReward: 60, relatedFileIds: ["fv2"] },
  { id: "v4", title: "Narrative in Data", summary: "Turning analysis into a story an exec can act on.", order: 4, prereqIds: ["v3"], status: "locked", xpReward: 60, relatedFileIds: ["fv2"] },
];

const econTopics: Topic[] = [
  { id: "e1", title: "Supply & Demand", summary: "Market equilibrium and how prices carry information.", order: 1, prereqIds: [], status: "complete", xpReward: 40, relatedFileIds: ["fe1"] },
  { id: "e2", title: "Elasticity", summary: "How responsive quantity is to price — revenue implications.", order: 2, prereqIds: ["e1"], status: "active", xpReward: 50, relatedFileIds: ["fe1"] },
  { id: "e3", title: "Consumer Theory", summary: "Utility, indifference curves, and rational choice.", order: 3, prereqIds: ["e2"], status: "locked", xpReward: 60, relatedFileIds: ["fe2"] },
  { id: "e4", title: "Market Failure", summary: "Externalities, public goods, and the case for policy.", order: 4, prereqIds: ["e3"], status: "locked", xpReward: 70, relatedFileIds: ["fe2"] },
];

export const INITIAL_MODULES: Module[] = [
  {
    id: "ba-regression", title: "Business Analytics — Regression", code: "BA4025", colour: "purple", accent: "#ffaaf7", notebookId: "NB-8421",
    files: [
      { id: "f1", name: "Lecture 3 — Linear Regression.pdf", kind: "slides", extractedText: "Linear regression models the relationship between a dependent variable y and one or more predictors x. Ordinary Least Squares (OLS) minimises the sum of squared residuals. Key assumptions: linearity, independence, homoscedasticity, normality of residuals. Interpretation: the coefficient β1 is the expected change in y for a one-unit change in x1, holding other predictors constant." },
      { id: "f2", name: "Lecture 4 — Multicollinearity & VIF.pdf", kind: "slides", extractedText: "Multicollinearity arises when predictors are highly correlated, inflating standard errors and making individual coefficient estimates unstable. The Variance Inflation Factor (VIF) quantifies this: VIF = 1 / (1 - R²_j). VIF > 5 is a common warning; VIF > 10 is severe. Remedies: drop a variable, combine correlated predictors, or use regularisation." },
      { id: "f3", name: "Module Reading Pack — Weeks 3-4.pdf", kind: "reading", extractedText: "Model diagnostics: residual plots for non-linearity, Q-Q plots for normality, leverage and influence, Cook's distance. A worked example on a housing dataset with 5 predictors, one pair correlated at 0.92 — detecting and treating multicollinearity." },
    ],
    plan: regressionPlan, topics: regressionTopics, notebookTools: {},
  },
  {
    id: "data-viz", title: "Data Visualisation", code: "BA4030", colour: "cyan", accent: "#00fbfb", notebookId: "NB-9103",
    files: [
      { id: "fv1", name: "Grammar of Graphics — primer.pdf", kind: "reading", extractedText: "Every statistical graphic is built from: data, aesthetic mappings, geometric objects, statistical transformations, scales, coordinate system, and faceting. Position encodes most precisely; colour hue is categorical not quantitative; area is hard to decode; angle (pie charts) is worse than length (bars)." },
      { id: "fv2", name: "Dashboard design patterns.pdf", kind: "slides", extractedText: "Dashboards communicate state at a glance. Hierarchy: headline metric largest; supporting context smaller. Avoid chart-junk. Use small multiples to compare slices. Narrative: every chart should answer a question. End with a recommended action." },
    ],
    plan: vizPlan, topics: vizTopics, notebookTools: {},
  },
  {
    id: "microecon", title: "Microeconomics", code: "EC1040", colour: "green", accent: "#abd600", notebookId: "NB-5572",
    files: [
      { id: "fe1", name: "Supply, Demand, Elasticity — notes.pdf", kind: "notes", extractedText: "Markets clear where supply equals demand. Price elasticity of demand = %ΔQ / %ΔP. Elastic goods (|E|>1): total revenue falls as price rises. Inelastic (|E|<1): revenue rises as price rises. Determinants: substitutes, necessity vs luxury, time horizon, share of income." },
      { id: "fe2", name: "Market failure & externalities.pdf", kind: "reading", extractedText: "Market failure: private outcomes diverge from social optimum. Negative externalities (pollution): private cost < social cost → over-production. Positive externalities (vaccines, education): under-production. Remedies: Pigouvian tax, cap-and-trade, subsidy, regulation, property rights (Coase)." },
    ],
    plan: econPlan, topics: econTopics, notebookTools: {},
  },
];

export const INITIAL_WELLBEING: WellbeingState = { workload: 3, confidence: 3, stress: 3, updatedAt: new Date().toISOString() };

export const INITIAL_TIMETABLE: TimetableEvent[] = [
  { id: "t1", title: "Business Analytics — Lecture", moduleCode: "BA4025", kind: "lecture", dayOffset: 0, start: "10:00", end: "11:30", location: "O'Reilly Hall" },
  { id: "t2", title: "Regression tutorial", moduleCode: "BA4025", kind: "tutorial", dayOffset: 0, start: "14:00", end: "15:00", location: "Smurfit 2.14" },
  { id: "t3", title: "Assignment 2 due — Regression report", moduleCode: "BA4025", kind: "deadline", dayOffset: 2, start: "17:00", end: "17:00" },
  { id: "t4", title: "Data Visualisation — Lecture", moduleCode: "BA4030", kind: "lecture", dayOffset: 1, start: "09:00", end: "10:30", location: "Newman B004" },
  { id: "t5", title: "Stats Lab", moduleCode: "BA4025", kind: "lab", dayOffset: 3, start: "11:00", end: "13:00", location: "Science North Lab 2" },
];

export const INITIAL_SOCIETIES: SocietyEvent[] = [
  { id: "s1", society: "Business Analytics Society", title: "Careers in Data — industry panel", dayOffset: 1, start: "18:00", location: "Smurfit Atrium", tag: "career", subscribed: true },
  { id: "s2", society: "Mindfulness Soc", title: "Exam-season wind-down session", dayOffset: 2, start: "19:30", location: "Student Centre, Room 3", tag: "wellbeing", subscribed: true },
  { id: "s3", society: "Climbing Club", title: "Beginner bouldering night", dayOffset: 2, start: "20:00", location: "UCD Sports Centre", tag: "sport", subscribed: false },
  { id: "s4", society: "Film Soc", title: "Screening: 'Moneyball'", dayOffset: 3, start: "19:00", location: "Theatre L", tag: "social", subscribed: false },
  { id: "s5", society: "Peer Study Network", title: "Drop-in study group — BA modules", dayOffset: 4, start: "17:00", location: "Library Pod 4", tag: "wellbeing", subscribed: false },
];

export const FOCUS_HISTORY: { day: string; minutes: number }[] = [
  { day: "Mon", minutes: 65 },
  { day: "Tue", minutes: 40 },
  { day: "Wed", minutes: 95 },
  { day: "Thu", minutes: 75 },
  { day: "Fri", minutes: 110 },
];
