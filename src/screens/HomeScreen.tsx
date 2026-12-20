import React, { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ArtBackdrop } from '@/game/menu/ArtBackdrop';
import { SCREEN_SCENE } from '@/game/menu/sceneArt';
import { ButtonColumn, MenuButton } from '@/game/menu/MenuButton';
import { useI18n } from '@/game/i18n/i18n';
import { isAccountLoaded, useAccount } from '@/game/account/accountState';
import { NicknameDialog } from '@/game/account/NicknameDialog';
import { useCompact } from '@/game/ui/useCompact';

export function HomeScreen() {
  const { t } = useI18n();
  const account = useAccount();
  const [, setDone] = useState(0);
  const short = useCompact();
  // Primeiro acesso: pede o apelido do perfil (só depois de a conta carregar do armazenamento, para não perguntar de novo).
  const needNick = isAccountLoaded() && account.nick === null;
  return (
    <ArtBackdrop scene={SCREEN_SCENE.home} rail>
      <Image source={require('../../assets/images/game-logo-gold.png')} style={[styles.logo, short && styles.logoShort]} resizeMode="contain" />
      <ButtonColumn>
        <MenuButton label={t('home_play')} onPress={() => router.push('/play')} />
        <MenuButton label={t('home_profile')} variant="ghost" onPress={() => router.push('/profile' as never)} />
        <MenuButton label={t('home_options')} onPress={() => router.push('/options')} />
      </ButtonColumn>
      {needNick && <NicknameDialog first onDone={() => setDone((n) => n + 1)} />}
    </ArtBackdrop>
  );
}

const styles = StyleSheet.create({
  // Mascot + wordmark recoloured gold for this dark animated backdrop -
  // the source art is solid black, which would be invisible here (see
  // docs/AUDIT.md's notes on the logo assets).
  logo: { width: 170, height: 170, marginBottom: 4 },
  // celular deitado: o logo encolhe para os 3 botões caberem sem cortar o topo
  logoShort: { width: 112, height: 112, marginBottom: 2 },
});
