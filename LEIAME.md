# LokoLobo Brazil — guia de desenvolvimento

## Como iniciar

Requisitos: Node.js 18 ou superior.

```powershell
npm run install:all
npm run build:client
npm run server
```

O servidor serve a versão compilada do cliente em `http://localhost:3001`. Para desenvolver a interface com atualização automática, use um segundo terminal com `npm run client` e abra `http://localhost:5173`.

## Organização

- `shared/world.js`: mapas determinísticos, terrenos, colisões, portas e portais, compartilhados pelo cliente e servidor.
- `shared/gameContent.js`: biomas, itens, equipamentos, montarias e catálogo de monstros.
- `shared/npcs.js` e `shared/loreAndWorldData.js`: NPCs, missões e conteúdo narrativo.
- `server/server.js`: validação de movimento, combate, habilidades, PvP, salas, chat e ações de Staff.
- `server/db.js`: persistência local em JSON; em produção, o volume persistente do serviço precisa permanecer conectado.
- `client/src/game/GameScene.js`: câmera, cena Phaser, animações, partículas, controles e interação com a rede.
- `client/src/game/textures.js` e `paperdoll.js`: pixel art procedural e composição visual do personagem.
- `client/src/ui/`: HUD, mapa, diálogos, lojas e painel RC.

## Adicionar conteúdo

### Bioma

1. Registre o bioma em `shared/gameContent.js` com `id`, `name`, `subtitle`, `icon`, `color`, `level` e a regra `pvp`.
2. Acrescente a configuração de terreno e uma seed única em `REGION`, em `shared/world.js`; a seed mantém a geração reproduzível.
3. Registre a fábrica do mapa em `buildMap`. Para mapas regionais novos, verifique também `MAP_IDS`.
4. Associe monstros em `MONSTERS[].biomes` e, se necessário, adicione partículas/tinta em `GameScene.js`.
5. Verifique spawn, rota de retorno, colisões, acesso ao mapa e desempenho em desktop e celular.

### Monstro

Adicione uma entrada em `MONSTERS` com valores de vida, dano, velocidade, alcance, experiência, item de drop e a lista `biomes`. Use `boss: true` para um chefe. Garanta que o item de drop exista em `ITEMS`.

### Item e equipamento

Cadastre itens em `ITEMS` ou `GEAR`, conforme seja consumível ou equipamento. Para equipamento, preencha `slot`, atributos, preço e descrição; confira que o NPC de loja oferece o item e que o Paper Doll representa a aparência.

### NPC e missão

Cadastre o NPC em `shared/npcs.js` com mapa e posição. Para missão, inclua os requisitos e recompensas em `shared/loreAndWorldData.js`, depois valide início, progresso, conclusão e repetição no servidor.

## Estado desta etapa

O jogo já tem multiplayer autoritativo por Socket.IO, mapas determinísticos e conteúdo procedural. As novas regiões usam mapas de 128×128 células e incluem criaturas e chefes próprios; a cidade central segue preservada. O renderizador ainda monta cada região completa na entrada do mapa. Carregamento real por chunks, guildas/trocas e mais estados de animação são etapas futuras, portanto ainda não são descritos como concluídos.

PvP depende de `pvp` no bioma; os interiores de serviço e a ilha de evento permanecem zonas seguras. As portas continuam sendo confirmadas pelo servidor.

