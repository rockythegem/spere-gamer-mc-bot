/*
 * Project: Aternos 24/7 Bedrock AFK Bot
 * Author: Spere Gamer
 * YouTube: Spere Gamer
 */

const bedrock = require('bedrock-protocol');
const express = require('express');
const config = require('./config.json');

const app = express();
const PORT = process.env.PORT || 3000;

// Web dashboard jahan aapke channel ka naam dikhega
app.get('/', (req, res) => {
  res.send('<h1>Spere Gamer 24/7 Bedrock Bot is Active!</h1>');
});

app.listen(PORT, () => {
  console.log(`[Spere Gamer Bot] Web server port ${PORT} par chal raha hai`);
});

let botClient = null;
let moveInterval = null;

function startBot() {
  console.log(`[Spere Gamer Bot] Server (${config.host}:${config.port}) se connect kar raha hoon...`);

  const options = {
    host: config.host,
    port: Number(config.port),
    username: config.username,
    offline: true
  };

  if (config.version && config.version.trim() !== "") {
    options.version = config.version;
  }

  botClient = bedrock.createClient(options);

  botClient.on('spawn', () => {
    console.log(`[Spere Gamer Bot] ${config.username} server mein join ho gaya!`);

    // Anti-AFK: Har 30 second mein active rehne ke liye message bhejega
    clearInterval(moveInterval);
    moveInterval = setInterval(() => {
      if (botClient) {
        botClient.queue('text', {
          type: 'chat',
          needs_translation: false,
          source_name: config.username,
          xuid: '',
          platform_chat_id: '',
          message: 'Bot by Spere Gamer is Active'
        });
      }
    }, 30000);
  });

  botClient.on('disconnect', (packet) => {
    console.log('[Spere Gamer Bot] Server ne disconnect kiya:', packet);
    reconnect();
  });

  botClient.on('close', () => {
    console.log('[Spere Gamer Bot] Connection band ho gaya.');
    reconnect();
  });

  botClient.on('error', (err) => {
    console.log('[Spere Gamer Bot] Error aaya:', err.message);
  });
}

function reconnect() {
  clearInterval(moveInterval);
  botClient = null;
  console.log('[Spere Gamer Bot] 15 second mein dobara join karne ki koshish hogi...');
  setTimeout(startBot, 15000);
}

startBot();
