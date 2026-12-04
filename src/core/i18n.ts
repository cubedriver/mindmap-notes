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

const STORE = 'mindmap-notes-lang';
/** Schlüssel aus der Zeit, als das Plugin noch „Simple Mindmap“ hieß */
const OLD_STORE = 'simple-mindmap-lang';
let lang: Lang = detect();
const listeners = new Set<(l: Lang) => void>();

export function getLang(): Lang {
  return lang;
}

/** Sprache wechseln, merken und alle offenen Ansichten benachrichtigen. */
export function setLang(next: Lang): void {
  if (next === lang) return;
  lang = next;
  try {
    window.localStorage.setItem(STORE, next);
  } catch {
    // ohne Speicher gilt die Wahl nur bis zum Schließen
  }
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

/** Gespeicherte Wahl, sonst die Sprache von Obsidian bzw. des Browsers. */
function detect(): Lang {
  try {
    const stored = window.localStorage.getItem(STORE) ?? window.localStorage.getItem(OLD_STORE);
    if (stored === 'de' || stored === 'en') return stored;
    // Obsidian legt seine Oberflächensprache hier ab (fehlt = Englisch)
    const app = window.localStorage.getItem('language');
    const nav = typeof navigator !== 'undefined' ? navigator.language : '';
    const isObsidian = typeof (window as unknown as { app?: unknown }).app === 'object';
    const pick = isObsidian ? app || 'en' : app || nav || document.documentElement.lang || 'de';
    return pick.toLowerCase().startsWith('de') ? 'de' : 'en';
  } catch {
    return 'de';
  }
}
