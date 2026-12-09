import type { Lang } from './translations';

/** Parte 9: tela de confirmação de saída. Mesclado em extraStrings.ts. */
export const STRINGS_PARTE9: Record<Lang, Record<string, string>> = {
  pt: {
    exit_question: 'Quer mesmo sair do jogo?',
    exit_confirm: 'SAIR DO JOGO',
    exit_ios_note: 'No iPhone e no iPad o sistema não deixa o app se fechar sozinho. Deslize para cima para sair.',
  },
  en: {
    exit_question: 'Do you really want to quit the game?',
    exit_confirm: 'QUIT GAME',
    exit_ios_note: 'On iPhone and iPad the system does not let an app close itself. Swipe up to leave.',
  },
  es: {
    exit_question: '¿Seguro que quieres salir del juego?',
    exit_confirm: 'SALIR DEL JUEGO',
    exit_ios_note: 'En iPhone y iPad el sistema no deja que la app se cierre sola. Desliza hacia arriba para salir.',
  },
  fr: {
    exit_question: 'Voulez-vous vraiment quitter le jeu ?',
    exit_confirm: 'QUITTER LE JEU',
    exit_ios_note: "Sur iPhone et iPad, le système ne permet pas à l'app de se fermer seule. Balayez vers le haut pour quitter.",
  },
  ja: {
    exit_question: '本当にゲームを終了しますか？',
    exit_confirm: 'ゲームを終了',
    exit_ios_note: 'iPhoneとiPadでは、アプリは自分で終了できません。上にスワイプして閉じてください。',
  },
};
