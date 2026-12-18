# Como traduzir uma campanha (en, es, fr, ja)

Projeto: Meme Fighter RPG (Expo/TypeScript). NÃO é repositório git; não faça commit. Só crie arquivos em `tools/story-i18n/`; não altere nada em `src/`; não rode `npm test`.

1. `node tools/extract-story-texts.cjs <id>` imprime um array JSON com os textos em português a traduzir (títulos de missão, dicas, capítulos "Ato N · ...", falas, nomes e papéis de NPC, escolhas e opções). Cada string é uma chave.
2. Leia `src/game/story/campaigns/<arquivo>.ts` para entender a história, quem fala e o tom (humor de meme brasileiro, emotivo nos momentos sérios). Use `grep` em `src/game/story/campaigns/doggeTexts.ts`, nas cutscenes da campanha e em `src/game/i18n/translations.ts` para manter os MESMOS nomes de lugares, itens e personagens já traduzidos (ex.: "Capitão Ferro" = Captain Ferro / Capitán Ferro / Capitaine Ferro / フェロ隊長). Nome próprio sem tradução existente fica como está.
3. Escreva `tools/story-i18n/<id>.json` (se ficar grande, divida em `<id>.2.json`, `<id>.3.json`; cada um um objeto JSON válido): `{ "texto em português IDÊNTICO à chave": ["en", "es", "fr", "ja"], ... }`. Copie a chave caractere por caractere (acentos, aspas, reticências).
4. Rode `node tools/check-story-texts.cjs <id>` e corrija até imprimir "OK".

## Estilo (obrigatório)
- NUNCA use travessão longo (—) nem meia-risca (–). Use vírgula, ponto, dois-pontos ou "..." como no original.
- Natural, não literal; mantenha sentido, humor e tom. en: inglês dos EUA. es: neutro latino-americano, "tú". fr: natural; "tu" entre amigos, rivais e crianças, "vous" para autoridades e lojistas formais, consistente por personagem; apóstrofo tipográfico ’. ja: frase curta e natural; personagens informais ou rudes em forma simples (だ/する), NPC educado ou comerciante em です/ます; 「」 só se o original tiver aspas; sem furigana.
- Textos de HUD (títulos de missão, dicas de uma linha, "Ato N · Nome", nomes e papéis de NPC): CURTOS, no máximo cerca de 1,2 vez o português. Falas podem ter tamanho natural.
- Preserve !, ?, ..., números e o ponto médio "·". "Ato N · Nome" vira "Act N · ...", "Acto N · ...", "Acte N · ...", "第N幕 · ..." (ja).

Ao terminar, responda em até 3 linhas: quantos textos, se o check deu OK, e dúvidas de termos sem tradução definida.

## Textos da campanha do Dogge
`dogge.json` guarda as traduções das missões de caminho novas do Dogge (`src/game/story/missionsCaminhos.ts`). Ele não passa por `extract-story-texts.cjs`, que só lê as campanhas do registro: ao criar uma missão ali, acrescente as chaves a esse arquivo e rode `node tools/build-story-texts.cjs`. `dogge.2.json` guarda as traduções das demais missões do Dogge (`missionsDogge.ts`, `missionsStory.ts`, cassino, troncos e mar): títulos, dicas, capítulos e falas. Os dois arquivos viram a mesma tabela `dogge`. `dogge.3.json` guarda nomes, cargos e falas dos NPCs do mundo (`npcs.ts`) e as opções e resultados das escolhas da história (`storyChoices.ts`). Os três arquivos viram a mesma tabela `dogge`. Os nomes devem ser os mesmos das dicas das missões (ex.: Vovô Bento = Grandpa Bento, Capitão Ferro = Captain Ferro); o teste `cobertura-npcs-dogge` confere isso. Nenhuma dessas traduções foi revisada por falante nativo.
