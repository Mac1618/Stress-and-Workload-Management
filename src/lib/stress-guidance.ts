// Recommendations and motivational messages from the psychologist's
// assessment document (sections VI–VIII), word for word, and the rule for
// which of them a result shows. Pure, with relative imports only, so
// `node --test` can run it directly.
import type { StressLevel } from "../types/group.ts";
import { ASSESSMENT_SECTIONS, highestDimensions } from "./stress-assessment.ts";
import type { Dimension, DimensionScores } from "./stress-assessment.ts";

export interface LevelGuidance {
  title: string;
  message: string[];
  actions: string[];
  motivation: string[];
}

export const LEVEL_GUIDANCE: Record<StressLevel, LevelGuidance> = {
  Low: {
    title: "Low reported academic stress",
    message: [
      "Your responses indicate a relatively low level of reported academic stress. You appear to be managing your academic responsibilities well based on your current responses.",
      "Continue developing healthy study habits, maintaining a balanced routine, and recognizing your progress.",
    ],
    actions: [
      "Maintain a consistent study schedule.",
      "Continue organizing your assignments and academic deadlines.",
      "Set realistic goals for each school day.",
      "Monitor your academic progress regularly.",
      "Maintain a healthy balance between schoolwork and personal activities.",
      "Make time for hobbies and recreational activities.",
      "Continue practicing effective time-management strategies.",
      "Allow sufficient time for rest and relaxation.",
      "Recognize and celebrate your accomplishments.",
      "Ask for academic assistance whenever necessary.",
    ],
    motivation: [
      "Keep up the good work! Every small effort contributes to your growth.",
      "Continue building healthy habits. Consistency is an important part of success.",
      "Your well-being matters just as much as your academic achievements.",
    ],
  },
  Medium: {
    title: "Moderate reported academic stress",
    message: [
      "Your responses suggest that you may be experiencing some academic stress. Your school responsibilities may sometimes feel challenging, and it may be helpful to reassess your priorities and develop strategies for managing your workload.",
      "Recognizing these experiences is an important step toward improving your academic habits and overall well-being.",
    ],
    actions: [
      "Make a list of your pending academic requirements.",
      "Arrange tasks according to their deadlines and importance.",
      "Divide large assignments into smaller and more manageable activities.",
      "Use a planner or calendar to monitor deadlines.",
      "Avoid postponing academic tasks whenever possible.",
      "Take short breaks between study sessions.",
      "Identify academic responsibilities where you may need additional assistance.",
      "Communicate with teachers or classmates when instructions are unclear.",
      "Maintain regular sleeping and eating routines.",
      "Make time for activities that help you relax and recharge.",
    ],
    motivation: [
      "You do not have to accomplish everything at once. Take one step at a time.",
      "Progress does not always mean doing more; sometimes it means learning how to manage your responsibilities better.",
      "It is okay to ask for help. You do not have to figure everything out alone.",
    ],
  },
  High: {
    title: "High reported academic stress",
    message: [
      "Your responses indicate a higher level of reported academic stress. Your academic responsibilities may be affecting your emotional, physical, or cognitive well-being.",
      "Consider reviewing your current workload, identifying areas where you need assistance, and seeking appropriate support.",
      "Remember that your well-being is important alongside your academic responsibilities.",
    ],
    actions: [
      "Identify the academic tasks that require immediate attention.",
      "Break demanding assignments into smaller and manageable steps.",
      "Set realistic goals based on your available time and resources.",
      "Review your workload and identify tasks where you may need assistance.",
      "Communicate with teachers if you are having difficulty meeting academic deadlines.",
      "Avoid comparing your academic progress with that of other students.",
      "Allow yourself sufficient time for rest and personal activities.",
      "Talk with a trusted family member, teacher, or school guidance personnel.",
      "Consider scheduling a consultation with the school Guidance Center.",
      "Seek appropriate support if your experiences persist or interfere with your daily functioning.",
    ],
    motivation: [
      "Your academic performance does not define your worth. Your well-being matters.",
      "Asking for support is a positive step toward managing your challenges.",
      "You are allowed to take things one step at a time. You do not have to face every challenge alone.",
    ],
  },
};

export interface DimensionGuidance {
  actions: string[];
  motivation: string;
}

export const DIMENSION_GUIDANCE: Record<Dimension, DimensionGuidance> = {
  emotional: {
    actions: [
      "Identify the academic situations that contribute to your worries.",
      "Practice expressing your feelings through journaling or personal reflection.",
      "Set realistic expectations for your academic performance.",
      "Practice calming activities, such as mindful breathing or quiet reflection.",
      "Talk to someone you trust about your academic concerns.",
      "Recognize that making mistakes is part of learning.",
      "Seek support from school guidance personnel when academic pressure becomes difficult to manage.",
    ],
    motivation:
      "Your feelings are important, and it is okay to acknowledge them. Give yourself time to learn, improve, and manage your academic responsibilities one step at a time.",
  },
  physical: {
    actions: [
      "Establish a consistent sleeping routine.",
      "Take appropriate breaks during prolonged study sessions.",
      "Maintain regular meals and adequate hydration.",
      "Include enjoyable physical activities in your daily routine.",
      "Avoid sacrificing necessary rest just to complete nonurgent tasks.",
      "Create a comfortable and organized study environment.",
      "Seek appropriate health support if physical concerns persist.",
    ],
    motivation:
      "Taking care of your physical well-being is also part of being a responsible student. Remember to give yourself enough time to rest and recharge.",
  },
  cognitive: {
    actions: [
      "Use a checklist to monitor academic requirements.",
      "Break complicated assignments into smaller steps.",
      "Focus on one academic task at a time.",
      "Use reminders for important deadlines and activities.",
      "Organize notes according to subjects and topics.",
      "Review instructions carefully before beginning an academic task.",
      "Use planners, calendars, or other organizational tools to manage school responsibilities.",
    ],
    motivation:
      "Learning takes time, and you do not need to figure everything out immediately. Stay organized, focus on one task at a time, and recognize your progress.",
  },
};

// "The website may select three to five relevant recommendations and one
// motivational message for each result rather than displaying the entire
// recommendation library at once."
export const LEVEL_ACTIONS_SHOWN = 5;
export const DIMENSION_ACTIONS_SHOWN = 3;

// High results must include "encouragement to seek appropriate support"
// (section VIII), so the two support actions are always shown for High.
const HIGH_SUPPORT_ACTIONS = [8, 9];

export interface PickedLevelGuidance {
  level: StressLevel;
  title: string;
  message: string[];
  actions: string[];
  motivation: string;
}

export interface PickedDimensionGuidance {
  dimension: Dimension;
  title: string;
  actions: string[];
  motivation: string;
}

export interface PickedGuidance {
  /** Null until the score ranges are set and the result has a level. */
  level: PickedLevelGuidance | null;
  /** One entry per highest-scoring dimension (more than one on a tie). */
  dimensions: PickedDimensionGuidance[];
}

function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** `count` indexes from `pool`, starting at a seeded spot and wrapping round. */
function rotate(pool: number[], seed: string, count: number): number[] {
  const start = hash(seed) % pool.length;
  return Array.from({ length: Math.min(count, pool.length) }, (_, i) => pool[(start + i) % pool.length]);
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const inOrder = (indexes: number[], list: string[]) =>
  [...indexes].sort((a, b) => a - b).map((i) => list[i]);

/**
 * What one result shows: the level's message, a few of its actions and one
 * motivational message, plus tips for the highest-scoring dimension(s).
 * `seed` (the result's id) keeps the picks stable for a result while
 * different results show different ones.
 */
export function pickGuidance(input: {
  level: StressLevel | null;
  scores: DimensionScores;
  seed: string;
}): PickedGuidance {
  const { level, scores, seed } = input;

  let picked: PickedLevelGuidance | null = null;
  if (level) {
    const guidance = LEVEL_GUIDANCE[level];
    const pinned = level === "High" ? HIGH_SUPPORT_ACTIONS : [];
    const pool = range(guidance.actions.length).filter((i) => !pinned.includes(i));
    const chosen = [...rotate(pool, `${seed}:level`, LEVEL_ACTIONS_SHOWN - pinned.length), ...pinned];
    picked = {
      level,
      title: guidance.title,
      message: guidance.message,
      actions: inOrder(chosen, guidance.actions),
      motivation: guidance.motivation[hash(`${seed}:motivation`) % guidance.motivation.length],
    };
  }

  const dimensions = highestDimensions(scores).map((dimension) => {
    const guidance = DIMENSION_GUIDANCE[dimension];
    const chosen = rotate(range(guidance.actions.length), `${seed}:${dimension}`, DIMENSION_ACTIONS_SHOWN);
    return {
      dimension,
      title: ASSESSMENT_SECTIONS.find((s) => s.dimension === dimension)!.title,
      actions: inOrder(chosen, guidance.actions),
      motivation: guidance.motivation,
    };
  });

  return { level: picked, dimensions };
}
