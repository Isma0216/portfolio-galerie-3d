// Petit bus d'événements : l'interface et la scène annoncent ce qui se passe,
// les statistiques (et d'autres modules) écoutent sans dépendre du reste.
export interface EventMap {
  enter: Record<string, never>;
  'fiche:open': { id: string; source: 'visiteur' | 'visite-guidee' };
  'fiche:close': { id: string; secondes: number };
  'tour:start': Record<string, never>;
  'tour:end': { complete: boolean };
  'simple:open': { depuis: 'rideau' | 'galerie' };
  'sound': { on: boolean };
  'secret': { id: string; total: number };
  'webgl:indisponible': Record<string, never>;
}
type Handler<K extends keyof EventMap> = (data: EventMap[K]) => void;
const handlers = new Map<keyof EventMap, ((data: never) => void)[]>();

export function on<K extends keyof EventMap>(name: K, fn: Handler<K>): void {
  if (!handlers.has(name)) handlers.set(name, []);
  handlers.get(name)!.push(fn as (data: never) => void);
}
export function emit<K extends keyof EventMap>(name: K, data: EventMap[K]): void {
  for (const fn of (handlers.get(name) ?? []) as Handler<K>[]) {
    try { fn(data); } catch (e) { console.error(e); }
  }
}
