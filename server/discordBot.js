import { ActivityType, Client, GatewayIntentBits } from 'discord.js';

let client;

/** Keeps the community bot connected to Discord while the game server runs. */
export function startDiscordBot(log = console.log) {
  const token = process.env.DISCORD_BOT_TOKEN?.trim();
  if (!token) {
    log('[discord] Bot offline: configure DISCORD_BOT_TOKEN in the hosting service.');
    return null;
  }

  client = new Client({ intents: [GatewayIntentBits.Guilds] });
  client.once('ready', readyClient => {
    readyClient.user.setPresence({
      status: 'online',
      activities: [{ name: 'LokoLobo Brazil', type: ActivityType.Playing }]
    });
    log(`[discord] Bot online como ${readyClient.user.tag}.`);
  });
  client.on('error', error => log(`[discord] Erro de conexão: ${error.message}`));
  client.login(token).catch(error => {
    log(`[discord] Não foi possível conectar: ${error.message}`);
  });

  const shutdown = () => client?.destroy();
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
  return client;
}

