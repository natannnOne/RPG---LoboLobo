const appId=process.env.DISCORD_APPLICATION_ID,token=process.env.DISCORD_BOT_TOKEN,guildId=process.env.DISCORD_GUILD_ID;
if(!appId||!token){console.error('Defina DISCORD_APPLICATION_ID e DISCORD_BOT_TOKEN para registrar os comandos.');process.exit(1);}
const scope=guildId?`guilds/${guildId}/commands`:'commands';
const commands=[
  {name:'graal-chat',type:1,description:'Enviar uma mensagem do Discord para o jogo',options:[{name:'mensagem',description:'Mensagem para todos os jogadores online',type:3,required:true,max_length:400}]},
  {name:'graal-anunciar',type:1,description:'Anunciar um evento para quem está no jogo',options:[{name:'mensagem',description:'Texto do anúncio',type:3,required:true,max_length:400}]}
];
for(const command of commands){
  const response=await fetch(`https://discord.com/api/v10/applications/${appId}/${scope}`,{method:'POST',headers:{Authorization:`Bot ${token}`,'Content-Type':'application/json'},body:JSON.stringify(command)});
  if(!response.ok){console.error(`Falha ao registrar /${command.name}: HTTP ${response.status} ${await response.text()}`);process.exit(1);}
  await response.arrayBuffer();console.log(`Comando /${command.name} registrado (${guildId?'servidor de teste':'global'}).`);
}

