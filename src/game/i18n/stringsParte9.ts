import type { Lang } from './translations';

/** Parte 9: tela de confirmação de saída e medidor de desempenho. Mesclado em extraStrings.ts. */
export const STRINGS_PARTE9: Record<Lang, Record<string, string>> = {
  pt: {
    exit_question: 'Quer mesmo sair do jogo?',
    exit_confirm: 'SAIR DO JOGO',
    exit_ios_note: 'No iPhone e no iPad o sistema não deixa o app se fechar sozinho. Deslize para cima para sair.',
    opt_perf_meter: 'MEDIDOR DE DESEMPENHO',
    opt_perf_meter_note: 'Mostra no rodapé os quadros por segundo e o tempo de cada quadro, medidos ao vivo. No celular mede a thread do JavaScript.',
    perf_worst: 'pior',
    perf_slow: 'lentos',
  },
  en: {
    exit_question: 'Do you really want to quit the game?',
    exit_confirm: 'QUIT GAME',
    exit_ios_note: 'On iPhone and iPad the system does not let an app close itself. Swipe up to leave.',
    opt_perf_meter: 'PERFORMANCE METER',
    opt_perf_meter_note: 'Shows frames per second and frame time at the bottom of the screen, measured live. On phones it measures the JavaScript thread.',
    perf_worst: 'worst',
    perf_slow: 'slow',
  },
  es: {
    exit_question: '¿Seguro que quieres salir del juego?',
    exit_confirm: 'SALIR DEL JUEGO',
    exit_ios_note: 'En iPhone y iPad el sistema no deja que la app se cierre sola. Desliza hacia arriba para salir.',
    opt_perf_meter: 'MEDIDOR DE RENDIMIENTO',
    opt_perf_meter_note: 'Muestra abajo los cuadros por segundo y el tiempo de cada cuadro, medidos en vivo. En el móvil mide el hilo de JavaScript.',
    perf_worst: 'peor',
    perf_slow: 'lentos',
  },
  fr: {
    exit_question: 'Voulez-vous vraiment quitter le jeu ?',
    exit_confirm: 'QUITTER LE JEU',
    exit_ios_note: "Sur iPhone et iPad, le système ne permet pas à l'app de se fermer seule. Balayez vers le haut pour quitter.",
    opt_perf_meter: 'COMPTEUR DE PERFORMANCE',
    opt_perf_meter_note: 'Affiche en bas les images par seconde et le temps par image, mesurés en direct. Sur téléphone, il mesure le fil JavaScript.',
    perf_worst: 'pire',
    perf_slow: 'lentes',
  },
  ja: {
    exit_question: '本当にゲームを終了しますか？',
    exit_confirm: 'ゲームを終了',
    exit_ios_note: 'iPhoneとiPadでは、アプリは自分で終了できません。上にスワイプして閉じてください。',
    opt_perf_meter: 'パフォーマンス表示',
    opt_perf_meter_note: '画面の下にFPSと1フレームの時間をリアルタイムで表示します。スマホではJavaScriptスレッドを計測します。',
    perf_worst: '最長',
    perf_slow: '遅延',
  },
};
