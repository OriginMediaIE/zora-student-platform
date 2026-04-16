export type FileAsset = {
  id: string;
  name: string;
  kind: "pdf" | "slides" | "notes" | "reading";
  extractedText: string;
};

export type Milestone = {
  id: string;
  title: string;
  steps: string[];
  estMinutes: number;
  priority: "high" | "medium" | "low";
  done: boolean;
};

export type StudyPlan = {
  summary: string;
  milestones: Milestone[];
};

export type WellbeingState = {
  workload: number;
  confidence: number;
  stress: number;
  updatedAt: string;
};

export type TopicStatus = "locked" | "active" | "complete";

export type Topic = {
  id: string;
  title: string;
  summary: string;
  order: number;
  prereqIds: string[];
  status: TopicStatus;
  xpReward: number;
  relatedFileIds: string[];
};

export type FlashCard = { term: string; definition: string };

export type NotebookTools = {
  summary?: string;
  audioBriefingScript?: string;
  audioBriefingMinutes?: number;
  flashCards?: FlashCard[];
  studyGuide?: string;
};

export type Module = {
  id: string;
  title: string;
  code: string;
  colour: "purple" | "cyan" | "green";
  accent: string;
  files: FileAsset[];
  notebookId: string;
  plan: StudyPlan;
  topics: Topic[];
  notebookTools: NotebookTools;
};

export type TimetableEvent = {
  id: string;
  title: string;
  moduleCode?: string;
  kind: "lecture" | "tutorial" | "lab" | "deadline";
  dayOffset: number;
  start: string;
  end: string;
  location?: string;
};

export type SocietyEvent = {
  id: string;
  society: string;
  title: string;
  dayOffset: number;
  start: string;
  location: string;
  tag: "social" | "wellbeing" | "career" | "sport";
  subscribed: boolean;
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Level = "beginner" | "advanced" | "master";

export type AvatarConfig = {
  hatColour: string;
  hatStyle: "cap" | "tophat" | "none";
  headColour: string;
  torsoColour: string;
  legsColour: string;
  accessory: "glasses" | "headphones" | "none";
};

export type User = {
  name: string;
  xp: number;
  streakDays: number;
  avatar: AvatarConfig;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};
