/** Núcleo do multiplayer com o host como mini servidor. Não depende do transporte (WebRTC, WebSocket...). */
export const MAX_PLAYERS = 5; // host incluído
export type Pos = { x: number; y: number; t: number };
export type Action = { seq: number; kind: string; data?: unknown };
type Player = { secret: string; lastSeq: number; online: boolean };

export function createHost(hostId: string, apply: (id: string, a: Action) => void) {
  const players = new Map<string, Player>([[hostId, { secret: '', lastSeq: 0, online: true }]]);
  const online = () => [...players].filter(([, p]) => p.online).map(([id]) => id);
  return {
    online,
    /** Entrada ou reconexão. O segredo impede que outro aparelho assuma o jogador. */
    join(id: string, secret: string): { ok: true; lastSeq: number } | { ok: false; reason: 'full' | 'denied' } {
      const p = players.get(id);
      if (id === hostId || (p && p.secret !== secret)) return { ok: false, reason: 'denied' };
      if (!p?.online && online().length >= MAX_PLAYERS) return { ok: false, reason: 'full' };
      const next = p ?? { secret, lastSeq: 0, online: true };
      next.online = true;
      players.set(id, next);
      return { ok: true, lastSeq: next.lastSeq };
    },
    leave(id: string) {
      const p = players.get(id);
      if (p && id !== hostId) p.online = false;
    },
    /** Aplica cada ação uma única vez e em ordem. Devolve a confirmação (último número aplicado). */
    receive(id: string, a: Action): number | null {
      const p = players.get(id);
      if (!p?.online) return null;
      if (a.seq === p.lastSeq + 1) {
        apply(id, a);
        p.lastSeq = a.seq;
      }
      return p.lastSeq;
    },
  };
}

/** Lado do convidado: guarda cada ação até o host confirmar; `pending` é reenviado. */
export function createOutbox() {
  let seq = 0;
  let pending: Action[] = [];
  return {
    push(kind: string, data?: unknown): Action {
      const a = { seq: ++seq, kind, data };
      pending.push(a);
      return a;
    },
    ack(last: number) {
      pending = pending.filter((a) => a.seq > last);
    },
    /** Depois de (re)entrar: continua a numeração a partir do que o host já tem. */
    resume(last: number) {
      pending = pending.filter((a) => a.seq > last).map((a, i) => ({ ...a, seq: last + 1 + i }));
      seq = last + pending.length;
    },
    pending: () => pending,
  };
}

/** Posição suave de outro jogador entre duas atualizações (desenhar com ~100 ms de atraso). */
export function interpolate(buffer: Pos[], at: number): Pos | null {
  if (!buffer.length) return null;
  const i = buffer.findIndex((p) => p.t >= at);
  if (i === 0) return buffer[0];
  if (i < 0) return buffer[buffer.length - 1];
  const a = buffer[i - 1];
  const b = buffer[i];
  const k = (at - a.t) / (b.t - a.t);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, t: at };
}
