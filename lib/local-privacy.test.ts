import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { collectUserStorageKeys } from './local-privacy';

describe('collectUserStorageKeys', () => {
  it('selects all storage keys for the signed-out user while preserving guest and other accounts', () => {
    const keys = [
      'language_flashcards_theme',
      'language_flashcards_decks_guest',
      'language_flashcards_cards_guest',
      'language_flashcards_decks_userA',
      'language_flashcards_cards_userA',
      'language_flashcards_streak_userA',
      'language_flashcards_directions_userA',
      'language_flashcards_sync_meta_userA',
      'language_flashcards_synced_decks_userA',
      'language_flashcards_daily_reviews_v2_userA',
      'language_flashcards_review_events_v1_userA',
      'language_flashcards_daily_goal_v1_userA',
      'language_flashcards_progress_dirty_v1_userA',
      'language_flashcards_pending_review_events_v1_userA',
      'language_flashcards_ui_prefs_v1_userA',
      'language_flashcards_study_session_v1::userA::all::due',
      'language_flashcards_study_session_v1::userA::deck-1::sequential',
      'language_flashcards_decks_userB',
      'language_flashcards_study_session_v1::userB::all::due',
      'language_flashcards_study_session_v1::guest::all::due',
    ];

    const matched = collectUserStorageKeys(keys, 'userA');

    assert.equal(matched.length, 14);
    assert.ok(!matched.includes('language_flashcards_theme'));
    assert.ok(!matched.includes('language_flashcards_decks_guest'));
    assert.ok(!matched.includes('language_flashcards_decks_userB'));
    assert.ok(!matched.includes('language_flashcards_study_session_v1::userB::all::due'));
    assert.ok(!matched.includes('language_flashcards_study_session_v1::guest::all::due'));
    assert.ok(matched.includes('language_flashcards_decks_userA'));
    assert.ok(matched.includes('language_flashcards_study_session_v1::userA::all::due'));
    assert.ok(matched.includes('language_flashcards_study_session_v1::userA::deck-1::sequential'));
  });

  it('returns empty array for blank user IDs', () => {
    assert.deepEqual(collectUserStorageKeys(['language_flashcards_decks_guest'], ''), []);
    assert.deepEqual(collectUserStorageKeys(['language_flashcards_decks_guest'], '   '), []);
  });
});
