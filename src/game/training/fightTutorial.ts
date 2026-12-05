/**
 * TUTORIAL DA PRIMEIRA LUTA. Dicas curtas durante a luta livre contra a CPU (e no treino), uma de cada vez, que avançam quando o jogador FAZ a
 * ação (lida do estado real do lutador, seja por toque, teclado ou controle). Só orienta: não bloqueia a luta, não muda nada do jogo, e dá
 * para pular a qualquer momento. Depois de concluído (ou pulado) não aparece mais.
 */
export type TutorialAction = 'move' | 'jump' | 'flash' | 'shield' | 'strong' | 'aura' | 'super';

export const TUTORIAL_STEPS: TutorialAction[] = ['move', 'jump', 'flash', 'shield', 'strong', 'aura'];

/** quanto tempo o aviso "boa!" fica na tela entre uma dica e outra (ms) */
export const TUTORIAL_PRAISE_MS = 900;

/** Estado mínimo do lutador que o tutorial lê (o Fighter real tem esses campos). */
export interface TutorialProbe {
  state: string;
  isGrounded: boolean;
  isShielding: boolean;
  isCharging: boolean;
  attackType: string | null;
}

export function actionsFrom(p: TutorialProbe): TutorialAction[] {
  const out: TutorialAction[] = [];
  if (p.state === 'walk' || p.state === 'dash') out.push('move');
  if (!p.isGrounded) out.push('jump');
  if (p.attackType === 'flash') out.push('flash');
  if (p.attackType === 'strong') out.push('strong');
  if (p.attackType === 'ultimate') out.push('super');
  if (p.isShielding) out.push('shield');
  if (p.isCharging) out.push('aura');
  return out;
}

export class FightTutorial {
  private idx = 0;
  private praise = 0;
  private finished = false;
  private skipped = false;

  /** true quando a sequência acabou ou foi pulada */
  get done(): boolean {
    return this.finished || this.skipped;
  }
  get completedAll(): boolean {
    return this.finished;
  }
  /** dica atual (null se acabou ou está no aviso de "boa!") */
  current(): TutorialAction | null {
    if (this.done || this.praise > 0) return null;
    return TUTORIAL_STEPS[this.idx] ?? null;
  }
  stepNumber(): number {
    return Math.min(this.idx + 1, TUTORIAL_STEPS.length);
  }
  total(): number {
    return TUTORIAL_STEPS.length;
  }
  praising(): boolean {
    return !this.done && this.praise > 0;
  }
  /** o aviso de "boa!" depois da última dica (mostra o texto de conclusão) */
  finalPraise(): boolean {
    return this.praising() && this.idx >= TUTORIAL_STEPS.length;
  }
  skip() {
    this.skipped = true;
  }
  /** chame a cada quadro de luta com as ações vistas; `dtMs` é o tempo real do quadro */
  step(dtMs: number, seen: TutorialAction[]): { advanced: boolean; finished: boolean } {
    if (this.done) return { advanced: false, finished: false };
    if (this.praise > 0) {
      this.praise -= dtMs;
      if (this.praise <= 0) {
        this.praise = 0;
        if (this.idx >= TUTORIAL_STEPS.length) {
          this.finished = true;
          return { advanced: false, finished: true };
        }
      }
      return { advanced: false, finished: false };
    }
    const want = TUTORIAL_STEPS[this.idx];
    if (want && seen.includes(want)) {
      this.idx++;
      this.praise = TUTORIAL_PRAISE_MS;
      return { advanced: true, finished: false };
    }
    return { advanced: false, finished: false };
  }
}
