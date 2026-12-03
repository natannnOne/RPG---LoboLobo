# ⚔ Graalia Online — protótipo MMORPG 2D (estilo Graal Classic)

Node.js + Socket.io (servidor autoritativo) · Phaser 3 (cena do jogo) · React + Tailwind (HUD / Painel RC).
**Nenhum asset externo**: toda a pixel art (tiles, árvores, personagem em camadas, luz, partículas) é gerada por código.

## Estrutura
```
graalia/
├─ package.json                 # atalhos (install:all, server, client)
├─ shared/                      # código IDÊNTICO no cliente e no servidor
│  ├─ world.js                  # geração determinística dos mapas, colisão, warps
│  └─ appearance.js             # paletas + validação do Paper Doll
├─ server/
│  ├─ server.js                 # Socket.io: login, salas/mapas, sync, combate, chat, comandos RC
│  ├─ db.js                     # persistência (JSON) → troque por PostgreSQL/MongoDB aqui
│  └─ data/                     # db.json (gerado)
└─ client/
   ├─ index.html · vite.config.js · package.json
   └─ src/
      ├─ main.jsx               # cria o Phaser.Game + monta o React por cima
      ├─ net.js                 # socket.io-client
      ├─ App.jsx                # Login, HUD, chat, customização, broadcast, toasts
      ├─ ui/RCPanel.jsx         # Painel RC: janela flutuante arrastável
      └─ game/
         ├─ GameScene.js        # mundo, câmera lerp, iluminação, partículas, input, rede
         ├─ Avatar.js           # personagem: camadas, animação, interpolação, bolhas de chat
         ├─ paperdoll.js        # gera spritesheets por camada (corpo/cabeça/chapéu/escudo/espada)
         └─ textures.js         # tiles/objetos/luz/partículas procedurais + composição do chão
```

## Como rodar (Node 18+)
```bash
cd graalia
npm run install:all          # instala server/ e client/
# terminal 1
npm run server               # http://localhost:3001
# terminal 2
npm run client               # http://localhost:5173
```

## Testar com duas abas
1. **Aba 1** → `http://localhost:5173` → nome `admin`, senha `admin123` (conta Staff).
2. **Aba 2** → mesma URL → nome `Joao` (sem senha). Cada login recebe um visual aleatório.
3. Mova-se com **WASD/setas**; os dois personagens aparecem e se movem suavemente um para o outro.
4. **Enter** abre o chat → a mensagem vira bolha sobre a cabeça nas duas abas. `/e heart`, `/e wave`, `/e lol`… = emotes.
5. **ESPAÇO** (ou J) = golpe de espada (vê-se na outra aba; no mundo aberto tira 8 de HP do alvo à frente). **E** = animação de empurrar/puxar.
6. Entre na **casa** (porta no prédio a nordeste do spawn): troca de mapa sem loading; a outra aba vê você sumir.
7. Passe sob a copa de uma árvore → ela fica semitransparente. Água tem brilhos; o ciclo dia/noite dura 4 min.
8. Botão **👕 Aparência** troca camadas do Paper Doll em tempo real (a outra aba vê na hora).
9. Na aba `admin`: **F2**, `/rc` ou botão **RC** abre o painel. Jogador comum que tentar `/rc` recebe "Acesso negado".

### O que testar no Painel RC
| Ação | Como |
|---|---|
| Lista online (ID, ping, mapa, X/Y) | aba *Jogadores* (atualiza a cada 1 s) |
| Warp | selecione `Joao` → **Ir até** (você vai) / **Puxar** (ele vem) |
| Jail | **Jail** → ele vai para a Prisão (sem saídas); **Soltar** devolve ao spawn |
| Kick / Ban | motivo opcional; Ban persiste em `server/data/db.json` |
| Invisível | **👻 Invisível (eu)**: some para a aba 2 (você continua vendo-se translúcido) |
| Gralats / Curar / Velocidade / Aparência | linha de atributos (valores validados no servidor) |
| Broadcast | aba *Broadcast* → banner na tela de todos |
| Logs | aba *Logs*: conexões, chat, comandos RC, PvP em tempo real |

Staff: variável de ambiente `STAFF="admin:senha,mod:outra"` (padrão `admin:admin123`). **Troque em produção.**

### Integração com Discord
O jogo espelha mensagens de chat para um canal via webhook (`DISCORD_WEBHOOK_URL`) e recebe os slash commands `/graal-chat` e `/graal-anunciar` pelo endpoint de Interactions (`https://SEU_DOMINIO/discord/interactions`). O servidor precisa estar publicado por HTTPS para o Discord alcançar esse endpoint.

O servidor também conecta um bot Gateway para manter a presença **online**, mostrando “Jogando LokoLobo Brazil”. Configure `DISCORD_BOT_TOKEN` como variável secreta na Railway; sem ela, a integração HTTP do jogo continua funcionando, mas a presença do bot permanece offline.

1. Crie uma aplicação no Discord Developer Portal, copie o **Application ID** e a **Public Key** e configure a URL de Interactions acima.
2. Configure no processo do jogo `DISCORD_PUBLIC_KEY`. Para espelhar o chat, crie um webhook no canal e configure `DISCORD_WEBHOOK_URL`.
3. Para registrar os slash commands, defina temporariamente `DISCORD_APPLICATION_ID` e `DISCORD_BOT_TOKEN`; opcionalmente use `DISCORD_GUILD_ID` para registrar apenas no servidor de teste. Execute `npm --prefix server run discord:register`.
4. Para permitir `/graal-anunciar`, configure `DISCORD_ADMIN_ROLE_IDS` com os IDs dos cargos Staff separados por vírgula. O comando também fica restrito a administradores no Discord.

O token do bot só é usado pelo script de registro; não o coloque no código ou no cliente. O servidor valida a assinatura Ed25519 de cada interação. `/graal-chat` publica a mensagem para jogadores online; `/graal-anunciar` envia um banner no jogo.

## Arquitetura (resumo)
- **Servidor autoritativo**: o cliente prediz o próprio movimento, envia `move` a ~15 Hz; o servidor valida velocidade (`BASE_SPEED × speedMult`) e colisão (mesmo `shared/world.js`) e manda `you:correct` se houver trapaça/dessincronia. Warps de mapa são decididos pelo servidor.
- **Interpolação**: snapshots (`snap`, 15 Hz, só jogadores do mesmo mapa e visíveis) entram num buffer; o avatar é desenhado ~110 ms no passado interpolando entre dois pontos.
- **Mundo sem loading**: mapas são gerados deterministicamente a partir do id; o cliente só recebe `map:state` (posição + jogadores). Chão inteiro = 1 textura gigante; objetos em camadas de profundidade (tronco por Y, copas acima de todos, fade ao passar por baixo).
- **Iluminação**: `RenderTexture` escura em tela cheia com "buracos" macios (`erase` de um gradiente) para lanterna do jogador, outros jogadores e tochas; cor/intensidade seguem o ciclo dia/noite.
- **Paper Doll**: 5 camadas × (4 direções × 10 frames: idle, walk×4, slash×3, push×2), cacheadas por combinação de paleta.
- **RC seguro**: todo `rc:*` passa por `staff()` no servidor (checa `role`), nunca pelo cliente; tudo é logado.

## Próximos passos sugeridos
- Trocar `db.js` por PostgreSQL (`pg`) / MongoDB; mover senhas de staff para o banco.
- Arte real: substituir `textures.js`/`paperdoll.js` por atlas (mantendo chaves `t_*` e frames `f0..f39`).
- Mapas Tiled (JSON) no lugar do gerador; mais chunks/zonas conectadas e telhados (mesma técnica das copas).
- Escala: salas por mapa em processos separados + Redis adapter do Socket.io; delta-compression dos snapshots.
- Cliente: rate-limit por IP no login, validação de mensagens com schema (zod), CSP e Tailwind compilado.

## Executável (Windows) com Electron
O app empacota servidor + cliente numa janela; ao abrir, ele já sobe o servidor em `localhost:3001`.
```bash
npm run install:all     # instala Electron, electron-builder, Express, Socket.io e o cliente
npm run app             # testa como app desktop (sem gerar instalador)
npm run dist            # gera em release/: "Graalia Online <versão>.exe" (portátil) + instalador NSIS
```
- Contas/bans ficam em `%APPDATA%/Graalia Online/data/db.json`; staff padrão `admin / admin123` (mude via variável `STAFF`).
- Amigos na mesma rede entram abrindo `http://SEU_IP:3001` no navegador (o Firewall do Windows vai pedir permissão).
- Para jogar online pela internet, hospede só o servidor (`npm run server`) numa VPS e aponte o cliente com `VITE_SERVER_URL`.

## Hospedagem pública (GitHub + Railway)
O GitHub guarda o código; o serviço Node/Socket.io precisa continuar rodando numa hospedagem de servidor. O `railway.json` configura build, início e verificação de saúde. Conecte o repositório GitHub à Railway para publicar cada atualização enviada à branch principal.

Na Railway, mantenha **uma réplica** do servidor, crie um Volume montado em `/data` e defina `DATA_DIR=/data` e `STAFF=admin:SENHA_FORTE`. Nunca publique a senha Staff no repositório. Um único servidor mantém o Socket.io e o estado de mundo em comum para todos: conversas, movimentação, portais e mudanças do RC são transmitidos aos jogadores do mesmo mapa; contas e edições ficam no Volume entre reinicializações. A configuração atual é para uma réplica; escalar horizontalmente exige banco compartilhado e adaptador Redis do Socket.io.

Depois de vincular o repositório, faça push para a branch configurada; a Railway recompila o cliente e publica o jogo no mesmo endereço público. O arquivo `.env.example` documenta as variáveis sem incluir credenciais reais.

## Expansão LokoLobo Brazil
- A HUD inclui o Livro de Lore, jornadas com progresso/recompensas autoritativas e o Mercado de Graalia. Axé é ganho em combate, missões e troca de recursos; chapéus comprados atualizam o Paper Doll e são salvos na conta.
- O conteúdo compartilhado em `shared/loreAndWorldData.js` descreve a Crônica, cidades/regiões, missões e itens. `shared/umbandaClasses.js` inclui quatro arquétipos jogáveis e onze manifestações de fantasia inspiradas respeitosamente em Orixás e linhas de guias. Cada manifestação tem paleta, aura e poderes Q/E/R/F equilibrados a partir de arquétipos existentes; o texto distingue fantasia autoral de práticas religiosas.
- O RC continua validado no servidor por cargo Staff e agora pode definir/doar Axé, itens, chapéus e acessórios, ativar God Mode/No-Clip, invocar monstros e mover jogadores para a Ilha Staff. Esses recursos são exclusivamente administrativos e ficam registrados no log.
- Controles do jogo: **📖 Lore & Missões** abre capítulos, regiões e jornadas (inclui tarefas diárias); **🏪 Mercado** compra suprimentos, acessórios e manifestações; **⛏️ Coletar recursos** recolhe ervas, sementes e cristais próximos. Ganhe Axé explorando novos biomas, vencendo monstros/jogadores, completando jornadas e vendendo materiais. Aceite uma missão por vez e conclua os objetivos antes de resgatar as recompensas.

