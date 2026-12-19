import { localName } from './itemNames';
import { localDesc } from './itemDescs';

/**
 * Faz `name` e `description` de cada definição seguirem o idioma atual.
 * Quem lê `ITEMS[id].name` (inventário, mochila, missões, loja) já recebe o texto traduzido,
 * sem precisar chamar nada. Sem tradução, vale o texto em português da própria definição.
 */
export function localizeDefs<T extends { id: string; name: string; description: string }>(defs: Record<string, T>): Record<string, T> {
  for (const def of Object.values(defs)) {
    const baseName = def.name;
    const baseDesc = def.description;
    Object.defineProperty(def, 'name', { enumerable: true, configurable: true, get: () => localName(def.id, baseName) });
    Object.defineProperty(def, 'description', { enumerable: true, configurable: true, get: () => localDesc(def.id, baseDesc) });
  }
  return defs;
}
