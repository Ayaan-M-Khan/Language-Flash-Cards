// Utilities for clearing signed-in user data from shared browsers upon sign-out.

const USER_SCOPED_EXACT_PREFIXES = [
  'language_flashcards_decks_',
  'language_flashcards_cards_',
  'language_flashcards_streak_',
  'language_flashcards_directions_',
  'language_flashcards_sync_meta_',
  'language_flashcards_synced_decks_',
  'language_flashcards_daily_reviews_v2_',
  'language_flashcards_review_events_v1_',
  'language_flashcards_daily_goal_v1_',
  'language_flashcards_progress_dirty_v1_',
  'language_flashcards_pending_review_events_v1_',
  'language_flashcards_ui_prefs_v1_',
] as const;

const STUDY_SESSION_PREFIX = 'language_flashcards_study_session_v1::';

/**
 * Pure helper that selects every localStorage key owned by a specific authenticated user ID.
 * Leaves guest keys, UI theme preferences, and other users' keys untouched.
 */
export function collectUserStorageKeys(allKeys: readonly string[], uid: string): string[] {
  const cleanUid = uid.trim();
  if (!cleanUid) return [];

  const exactSet = new Set(USER_SCOPED_EXACT_PREFIXES.map((prefix) => `${prefix}${cleanUid}`));
  const sessionPrefix = `${STUDY_SESSION_PREFIX}${cleanUid}::`;

  return allKeys.filter((key) => exactSet.has(key) || key.startsWith(sessionPrefix));
}

/**
 * Removes all account-scoped decks, cards, review history, sync queues, and study sessions
 * from localStorage when a user signs out so no personal data lingers on shared devices.
 */
export function clearUserLocalData(uid?: string | null): number {
  if (typeof window === 'undefined' || !uid || !uid.trim()) {
    return 0;
  }

  try {
    const allKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== null) allKeys.push(k);
    }

    const keysToRemove = collectUserStorageKeys(allKeys, uid);
    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }
    return keysToRemove.length;
  } catch {
    return 0;
  }
}
