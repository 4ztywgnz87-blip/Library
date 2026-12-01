import type { ReviewInsight } from './taste/vocab';
export type Status = 'reading' | 'owned' | 'read' | 'dnf' | 'wishlist' | 'radar';
export type Lang = 'en' | 'nl';

export const STATUSES: { id: Status; label: string; short: string }[] = [
  { id: 'reading', label: 'Currently reading', short: 'Reading' },
  { id: 'owned', label: 'To read', short: 'To read' },
  { id: 'read', label: 'Read', short: 'Read' },
  { id: 'dnf', label: 'Did not finish', short: 'DNF' },
  { id: 'wishlist', label: 'Wishlist', short: 'Wishlist' },
  { id: 'radar', label: 'On my radar', short: 'Radar' },
];

/** Books she doesn't have: the wishlist, and the ones she only keeps an eye on (her radar) */
export const notOwned = (b: { status: Status }) => b.status === 'wishlist' || b.status === 'radar';

export const GENRES = [
  'Romantasy',
  'Fantasy',
  'Romance',
  'Spicy',
  'Thriller',
  'Mystery',
  'Fiction',
  'Literature',
  'Historical',
  'Sci-fi',
  'Young adult',
] as const;
export type Genre = (typeof GENRES)[number];

export interface SeriesInfo {
  name: string;
  number?: number;
  /** Open Library series key, used to list the whole series */
  key?: string;
}

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  coverUrl?: string;
  /** Own photo of a special edition, stored as a data URL */
  customCover?: string;
  description?: string;
  genres: string[];
  pageCount?: number;
  publishedDate?: string;
  isbn13?: string;
  googleId?: string;
  olKey?: string;
  series?: SeriesInfo;
  /** Series was looked up automatically (so we don't keep asking) */
  seriesChecked?: boolean;
  /** Version of the automatic series/genre lookup that last ran for this book */
  lookupVersion?: number;
  /** Spine colour taken from the cover, and which cover it came from */
  spineColor?: string;
  spineColorFrom?: string;

  status: Status;
  /** Language of her copy */
  language: Lang;
  specialEdition: boolean;
  /** 0.25 – 5 in quarter steps */
  rating?: number;
  /** The rating card was saved at least once (also without stars) */
  ratingSaved?: boolean;
  review?: string;
  /** Marked as finished from her reading log (so taking that day off the log undoes it) */
  finishedVia?: 'log';
  /** Lent out right now: to whom, and since when */
  lent?: { to: string; since: number };
  /** Earlier loans of this book (returned) */
  loans?: { to: string; since: number; returnedAt: number }[];
  /** Last time Snug looked for a cover for this book and found none */
  coverTriedAt?: number;
  /** Where to buy exactly this edition (shown on her shared wishlist) */
  buyUrl?: string;
  /** The page she has reached (from her reading log) */
  currentPage?: number;
  /** What Snug read from her review (once per review), for her match scores */
  reviewInsight?: ReviewInsight;
  tags: string[];

  addedAt: number;
  updatedAt: number;
  startedAt?: number;
  finishedAt?: number;
  deleted?: boolean;
}

/** Shape of a record as it travels between app and server */
export interface SyncRecord {
  kind: 'book' | 'profile' | 'day' | 'tips';
  id: string;
  data: unknown;
  updatedAt: number;
  deleted: boolean;
}
