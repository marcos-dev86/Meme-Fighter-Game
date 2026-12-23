import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * Botão de jogo multitoque. NÃO usa Pressable: o "responder" do React Native só deixa UM elemento ativo por vez, então o
 * segundo dedo soltava o primeiro. Aqui cada botão rastreia os próprios ponteiros (web) ou toques (nativo).
 */
interface Props {
  /** Devolver false = ação bloqueada pela regra do jogo (mostra o estado "bloqueado"). */
  onPressIn?: () => boolean | void;
  onPressOut?: () => void;
  /** Só ao soltar normalmente (para quem abre menu). */
  onTap?: () => void;
  disabled?: boolean;
  testID?: string;
  style: (state: { pressed: boolean; blocked: boolean }) => StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export function HoldButton(props: Props) {
  const propsRef = useRef(props);
  propsRef.current = props;
  const ids = useRef(new Set<number>());
  const [held, setHeld] = useState<null | 'ok' | 'blocked'>(null);

  const down = (id: number) => {
    if (propsRef.current.disabled) return;
    const first = ids.current.size === 0;
    ids.current.add(id);
    if (first) setHeld(propsRef.current.onPressIn?.() === false ? 'blocked' : 'ok');
  };
  const up = (id: number, tap: boolean) => {
    if (!ids.current.delete(id) || ids.current.size > 0) return;
    setHeld(null);
    propsRef.current.onPressOut?.();
    if (tap) propsRef.current.onTap?.();
  };
  const releaseAll = useCallback(() => {
    if (ids.current.size === 0) return;
    ids.current.clear();
    setHeld(null);
    propsRef.current.onPressOut?.();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return releaseAll;
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', releaseAll);
    return () => {
      window.removeEventListener('blur', releaseAll);
      document.removeEventListener('visibilitychange', releaseAll);
      releaseAll(); // desmontou com o dedo em cima (entrou num prédio, abriu menu): solta
    };
  }, [releaseAll]);

  const events =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e: any) => {
            try { e.currentTarget.setPointerCapture(e.nativeEvent.pointerId); } catch {}
            down(e.nativeEvent.pointerId);
          },
          onPointerUp: (e: any) => up(e.nativeEvent.pointerId, true),
          onPointerCancel: (e: any) => up(e.nativeEvent.pointerId, false),
          onLostPointerCapture: (e: any) => up(e.nativeEvent.pointerId, false),
          onContextMenu: (e: any) => e.preventDefault(),
        }
      : {
          onTouchStart: (e: any) => down(Number(e.nativeEvent.identifier)),
          onTouchEnd: (e: any) => up(Number(e.nativeEvent.identifier), true),
          onTouchCancel: (e: any) => up(Number(e.nativeEvent.identifier), false),
        };

  return (
    <View
      {...(events as object)}
      testID={props.testID}
      accessibilityRole="button"
      hitSlop={10}
      style={[props.style({ pressed: held === 'ok', blocked: held === 'blocked' }), Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none', cursor: 'pointer' } as object) : null]}
    >
      {props.children}
    </View>
  );
}
