import type { PlanId } from "../plans";

/** Coach messages each plan may send per day. */
export const DAILY_COACH_LIMIT: Record<PlanId, number> = {
  student: 15,
  dentist: 40,
};

export const MAX_HISTORY_MESSAGES = 20;
export const MAX_MESSAGE_CHARS = 4000;
