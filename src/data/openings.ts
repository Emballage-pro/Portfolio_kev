import type { Lang } from '../i18n';

/**
 * Noms d'ouvertures : Chess.com les donne en anglais, sans apostrophes ni traits d'union.
 * Chaque ligne : début du nom Chess.com, puis anglais, français, hongrois. Le premier début qui correspond l'emporte.
 */
const OPENINGS: [string, string, string, string][] = [
  ['Alapin Sicilian', 'Sicilian Defense, Alapin', 'Sicilienne, variante Alapine', 'Szicíliai védelem, Alapin-változat'],
  ['Alekhine', 'Alekhine Defense', 'Défense Alekhine', 'Aljechin-védelem'],
  ['Benko', 'Benko Gambit', 'Gambit Benko', 'Benkő-gambit'],
  ['Birds Opening', 'Bird\'s Opening', 'Ouverture Bird', 'Bird-megnyitás'],
  ['Bishops Opening', 'Bishop\'s Opening', 'Ouverture du fou', 'Futómegnyitás'],
  ['Caro Kann', 'Caro-Kann Defense', 'Défense Caro-Kann', 'Caro–Kann-védelem'],
  ['Catalan', 'Catalan Opening', 'Ouverture catalane', 'Katalán megnyitás'],
  ['Center Game', 'Center Game', 'Partie du centre', 'Centrumjáték'],
  ['Danish Gambit', 'Danish Gambit', 'Gambit danois', 'Dán gambit'],
  ['Dutch Defense', 'Dutch Defense', 'Défense hollandaise', 'Holland védelem'],
  ['Englund Gambit', 'Englund Gambit', 'Gambit Englund', 'Englund-gambit'],
  ['English Opening', 'English Opening', 'Ouverture anglaise', 'Angol megnyitás'],
  ['Four Knights', 'Four Knights Game', 'Partie des quatre cavaliers', 'Négyhuszáros játék'],
  ['French Defense', 'French Defense', 'Défense française', 'Francia védelem'],
  ['Grunfeld', 'Grünfeld Defense', 'Défense Grünfeld', 'Grünfeld-védelem'],
  ['Giuoco Piano', 'Italian Game', 'Partie italienne', 'Olasz megnyitás'],
  ['Italian Game', 'Italian Game', 'Partie italienne', 'Olasz megnyitás'],
  ['Indian Game East Indian', 'East Indian Defense', 'Défense est-indienne', 'Kelet-indiai védelem'],
  ['Indian Game', 'Indian Defense', 'Défense indienne', 'Indiai védelem'],
  ['Kings Gambit', 'King\'s Gambit', 'Gambit du roi', 'Királycsel'],
  ['Kings Indian Defense', 'King\'s Indian Defense', 'Défense est-indienne', 'Királyindiai védelem'],
  ['Kings Pawn Opening', 'King\'s Pawn Opening', 'Ouverture du pion roi', 'Királygyalog-megnyitás'],
  ['London System', 'London System', 'Système de Londres', 'Londoni rendszer'],
  ['Modern Defense', 'Modern Defense', 'Défense moderne', 'Modern védelem'],
  ['Nimzo Indian', 'Nimzo-Indian Defense', 'Défense nimzo-indienne', 'Nimzoindiai védelem'],
  ['Nimzowitsch Defense', 'Nimzowitsch Defense', 'Défense Nimzowitsch', 'Nimzowitsch-védelem'],
  ['Old Benoni', 'Old Benoni Defense', 'Défense vieille-Benoni', 'Régi Benoni-védelem'],
  ['Benoni', 'Benoni Defense', 'Défense Benoni', 'Benoni-védelem'],
  ['Petrovs Defense', 'Petrov\'s Defense', 'Défense russe', 'Orosz védelem'],
  ['Philidor', 'Philidor Defense', 'Défense Philidor', 'Philidor-védelem'],
  ['Pirc', 'Pirc Defense', 'Défense Pirc', 'Pirc-védelem'],
  ['Queens Gambit', 'Queen\'s Gambit', 'Gambit dame', 'Vezércsel'],
  ['Queens Indian', 'Queen\'s Indian Defense', 'Défense ouest-indienne', 'Vezérindiai védelem'],
  ['Queens Pawn Opening English Defense', 'English Defense', 'Défense anglaise', 'Angol védelem'],
  ['Queens Pawn', 'Queen\'s Pawn Opening', 'Ouverture du pion dame', 'Vezérgyalog-megnyitás'],
  ['Reti', 'Réti Opening', 'Ouverture Réti', 'Réti-megnyitás'],
  ['Ruy Lopez', 'Ruy Lopez', 'Partie espagnole', 'Spanyol megnyitás'],
  ['Scandinavian', 'Scandinavian Defense', 'Défense scandinave', 'Skandináv védelem'],
  ['Scotch Game', 'Scotch Game', 'Partie écossaise', 'Skót játszma'],
  ['Sicilian Defense Smith Morra', 'Smith-Morra Gambit', 'Gambit Morra', 'Smith–Morra-gambit'],
  ['Sicilian', 'Sicilian Defense', 'Défense sicilienne', 'Szicíliai védelem'],
  ['Slav Defense', 'Slav Defense', 'Défense slave', 'Szláv védelem'],
  ['Trompowsky', 'Trompowsky Attack', 'Attaque Trompowsky', 'Trompowsky-támadás'],
  ['Vienna Game', 'Vienna Game', 'Partie viennoise', 'Bécsi játszma'],
];

/** À défaut de traduction, le nom de Chess.com reste affiché. */
export function openingName(name: string | null, lang: Lang): string {
  const row = name && OPENINGS.find(([start]) => name.startsWith(start));
  return row ? { en: row[1], fr: row[2], hu: row[3] }[lang] : name ?? '';
}
