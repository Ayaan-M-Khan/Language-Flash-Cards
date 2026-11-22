import { Deck, Flashcard } from './types';

const FORMULA_TRIGGER_RE = /^[\t\r ]*[=+\-@]|^[\t\r]/;

/**
 * Neutralizes spreadsheet formula prefixes (=, +, -, @, leading tab/CR) on exported text cells
 * so downloaded CSV/TSV files cannot trigger unintended formula evaluation in Excel or Sheets.
 */
export function neutralizeSpreadsheetFormula(value: string): string {
  if (!value) return '';
  if (FORMULA_TRIGGER_RE.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Escapes a single cell value according to RFC 4180 CSV rules with formula-injection protection.
 * Wraps values containing commas, double quotes, or line breaks in double quotes,
 * and escapes internal double quotes by doubling them.
 */
export function escapeCsvCell(
  value: string | number | boolean | null | undefined
): string {
  if (value === null || value === undefined) {
    return '';
  }

  const raw = typeof value === 'string' ? neutralizeSpreadsheetFormula(value) : String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/**
 * Escapes a single cell for TSV export by flattening embedded tabs/newlines and neutralizing formulas.
 */
export function escapeTsvCell(
  value: string | number | boolean | null | undefined
): string {
  if (value === null || value === undefined) {
    return '';
  }

  const flattened = String(value).replace(/[\t\r\n]+/g, ' ').trim();
  return typeof value === 'string' ? neutralizeSpreadsheetFormula(flattened) : flattened;
}

/**
 * Produces a filesystem-safe slug for exported backup filenames.
 */
export function buildDeckSlug(deckTitle: string): string {
  const slug = deckTitle
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'vocabulary-deck';
}

/**
 * Produces a filesystem-safe slug for exported CSV backup filenames.
 */
export function buildDeckCsvFilename(deckTitle: string, now: Date = new Date()): string {
  const safeSlug = buildDeckSlug(deckTitle);
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');

  return `${safeSlug}-backup-${yyyy}-${mm}-${dd}.csv`;
}

/**
 * Produces a filesystem-safe filename for exported TSV vocabulary tables.
 */
export function buildDeckTsvFilename(deckTitle: string): string {
  return `${buildDeckSlug(deckTitle)}-vocab.tsv`;
}

export const DECK_CSV_HEADERS = [
  'English',
  'Target Word',
  'Language',
  'Category',
  'Phonetic',
  'Part of Speech',
  'Example Sentence',
  'Example Translation',
  'Notes',
  'Mastery State',
  'Repetitions',
  'Interval (Days)',
  'Ease Factor',
  'Due Date',
  'Last Reviewed At',
] as const;

/**
 * Serializes a deck's flashcards into an RFC 4180 CSV string with a UTF-8 BOM
 * so non-Latin characters (kanji, accents, Arabic, Cyrillic) open cleanly in spreadsheet apps.
 */
export function buildDeckCsvContent(deck: Deck, deckCards: Flashcard[]): string {
  const headerLine = DECK_CSV_HEADERS.map((h) => escapeCsvCell(h)).join(',');

  const dataLines = deckCards.map((card) => {
    const row = [
      card.english,
      card.targetWord,
      card.language || deck.language,
      card.category ?? '',
      card.phonetic ?? '',
      card.partOfSpeech ?? '',
      card.exampleSentence?.target ?? '',
      card.exampleSentence?.english ?? '',
      card.notes ?? '',
      card.state,
      card.repetitions,
      card.intervalDays,
      Number((card.easeFactor ?? 2.5).toFixed(2)),
      card.dueDate,
      card.lastReviewedAt ?? '',
    ];
    return row.map((cell) => escapeCsvCell(cell)).join(',');
  });

  // Prepend UTF-8 BOM (\uFEFF) and join lines with standard CRLF (\r\n)
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
}

/**
 * Serializes a deck's flashcards into a sanitized UTF-8 TSV table for quick spreadsheet pasting.
 */
export function buildDeckTsvContent(deckCards: Flashcard[]): string {
  const header = ['English', 'Target Word', 'Category', 'Phonetic'].join('\t');
  const rows = deckCards.map((card) =>
    [
      escapeTsvCell(card.english),
      escapeTsvCell(card.targetWord),
      escapeTsvCell(card.category || ''),
      escapeTsvCell(card.phonetic || ''),
    ].join('\t')
  );
  return [header, ...rows].join('\n');
}

function triggerFileDownload(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Revoke object URL asynchronously after download is initiated
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 150);
}

/**
 * Triggers a local browser download of the deck's cards as a .csv backup file.
 */
export function exportDeckCardsToCsv(
  deck: Deck,
  deckCards: Flashcard[]
): { filename: string; rowCount: number } {
  const csvContent = buildDeckCsvContent(deck, deckCards);
  const filename = buildDeckCsvFilename(deck.title);
  triggerFileDownload(csvContent, 'text/csv;charset=utf-8;', filename);
  return { filename, rowCount: deckCards.length };
}

/**
 * Triggers a local browser download of the deck's cards as a sanitized .tsv table.
 */
export function exportDeckCardsToTsv(
  deck: Deck,
  deckCards: Flashcard[]
): { filename: string; rowCount: number } {
  const tsvContent = buildDeckTsvContent(deckCards);
  const filename = buildDeckTsvFilename(deck.title);
  triggerFileDownload(tsvContent, 'text/tab-separated-values;charset=utf-8;', filename);
  return { filename, rowCount: deckCards.length };
}
