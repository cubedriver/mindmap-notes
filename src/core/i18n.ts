/**
 * Sprache der Oberfläche (Deutsch / Englisch).
 *
 * Die deutschen Texte stehen direkt im Code und dienen als Schlüssel:
 * `tr('Löschen')` liefert auf Englisch „Delete“. Platzhalter: `tr('„{0}“ gelöscht.', name)`.
 * Fehlt eine Übersetzung, erscheint der deutsche Text (ein Test prüft, dass keine fehlt).
 */
import { EN } from './i18n-en.ts';

export type Lang = 'de' | 'en';
export const LANGS: Lang[] = ['de', 'en'];

let lang: Lang = detect();
/** Speichert die Wahl dauerhaft (vom Plugin bzw. der Demo gesetzt); ohne gilt sie nur bis zum Schließen. */
let save: ((l: Lang) => void) | null = null;
const listeners = new Set<(l: Lang) => void>();

export interface LanguageStorage {
  /** Sprache beim Start, z. B. aus den Plugin-Einstellungen */
  initial?: Lang;
  /** wird bei jedem Wechsel aufgerufen, um die Wahl zu sichern */
  save?: (l: Lang) => void;
}

/**
 * Woher die Sprache kommt und wohin ein Wechsel gespeichert wird. Der Kern selbst
 * merkt sich nichts; das Obsidian-Plugin legt die Wahl in seinen Einstellungen ab,
 * die Demo im Browser. Vor dem ersten Anzeigen einer Mindmap aufrufen.
 */
export function configureLanguage(opts: LanguageStorage): void {
  save = opts.save ?? null;
  if (opts.initial && opts.initial !== lang) {
    lang = opts.initial;
    for (const fn of [...listeners]) fn(lang);
  }
}

export function getLang(): Lang {
  return lang;
}

/** Sprache wechseln, merken und alle offenen Ansichten benachrichtigen. */
export function setLang(next: Lang): void {
  if (next === lang) return;
  lang = next;
  save?.(next);
  for (const fn of [...listeners]) fn(next);
}

/** Bei jedem Sprachwechsel `fn` aufrufen; liefert die Abmeldung zurück. */
export function onLangChange(fn: (l: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Deutschen Text in die aktuelle Sprache übersetzen und Platzhalter {0}, {1} … füllen. */
export function tr(de: string, ...args: (string | number)[]): string {
  const s = lang === 'en' ? (EN[de] ?? de) : de;
  return args.length ? s.replace(/\{(\d+)\}/g, (m, i: string) => (args[+i] === undefined ? m : String(args[+i]))) : s;
}

/** Vorgabe ohne gespeicherte Wahl: Sprache des Browsers bzw. der Seite, sonst Deutsch. */
function detect(): Lang {
  const nav = typeof navigator !== 'undefined' ? navigator.language : '';
  const page = typeof document !== 'undefined' ? document.documentElement.lang : '';
  const pick = nav || page || 'de';
  return pick.toLowerCase().startsWith('de') ? 'de' : 'en';
}
