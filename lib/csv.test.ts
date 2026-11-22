import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeckCsvContent,
  buildDeckCsvFilename,
  buildDeckTsvContent,
  buildDeckTsvFilename,
  escapeCsvCell,
  escapeTsvCell,
  neutralizeSpreadsheetFormula,
} from './csv';
import { Deck, Flashcard } from './types';

describe('CSV and TSV formula-safe export', () => {
  it('neutralizes spreadsheet formula prefixes in strings', () => {
    assert.equal(neutralizeSpreadsheetFormula('=SUM(A1:A2)'), "'=SUM(A1:A2)");
    assert.equal(neutralizeSpreadsheetFormula('+1+2'), "'+1+2");
    assert.equal(neutralizeSpreadsheetFormula('-2+3'), "'-2+3");
    assert.equal(neutralizeSpreadsheetFormula('@SUM(A1)'), "'@SUM(A1)");
    assert.equal(neutralizeSpreadsheetFormula('  =CMD()'), "'  =CMD()");
    assert.equal(neutralizeSpreadsheetFormula('\t=1+1'), "'\t=1+1");
    assert.equal(neutralizeSpreadsheetFormula('Buenos días'), 'Buenos días');
  });

  it('escapes RFC 4180 CSV cells and preserves safe numeric fields', () => {
    assert.equal(escapeCsvCell('=HYPERLINK("https://evil.test","click")'), '"\'=HYPERLINK(""https://evil.test"",""click"")"');
    assert.equal(escapeCsvCell('Hello, world'), '"Hello, world"');
    assert.equal(escapeCsvCell(2.5), '2.5');
    assert.equal(escapeCsvCell(null), '');
  });

  it('flattens tabs and newlines and neutralizes formulas in TSV export', () => {
    assert.equal(escapeTsvCell('hello\tworld\nnext'), 'hello world next');
    assert.equal(escapeTsvCell('=1+1'), "'=1+1");
  });

  it('produces clean filenames and sanitized CSV/TSV deck content', () => {
    const deck: Deck = {
      id: 'deck-1',
      title: 'Spanish / Café & Travel!!',
      language: 'Spanish',
      languageCode: 'es-ES',
      color: 'blue',
      description: 'Basics',
      icon: 'BookOpen',
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    const cards: Flashcard[] = [
      {
        id: 'card-1',
        deckId: 'deck-1',
        english: '=cmd|test',
        targetWord: 'Buenos días',
        language: 'Spanish',
        category: 'Greetings\tDaily',
        phonetic: 'bweh-nos dee-ahs',
        notes: 'Use in the morning',
        state: 'review',
        repetitions: 3,
        intervalDays: 7,
        easeFactor: 2.5,
        dueDate: '2026-01-10T00:00:00.000Z',
      },
    ];

    assert.equal(
      buildDeckCsvFilename(deck.title, new Date(2026, 3, 15)),
      'spanish-caf-travel-backup-2026-04-15.csv'
    );
    assert.equal(buildDeckTsvFilename(deck.title), 'spanish-caf-travel-vocab.tsv');

    const csv = buildDeckCsvContent(deck, cards);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.ok(csv.includes("'=cmd|test,Buenos días"));

    const tsv = buildDeckTsvContent(cards);
    const lines = tsv.split('\n');
    assert.equal(lines.length, 2);
    assert.equal(lines[1], "'=cmd|test\tBuenos días\tGreetings Daily\tbweh-nos dee-ahs");
  });
});
