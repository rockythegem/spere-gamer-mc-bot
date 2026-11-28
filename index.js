/*
 * Project: Aternos 24/7 Java AFK Bot
 * Author: Spere Gamer
 * YouTube: Spere Gamer
 */

const mineflayer = require('mineflayer');
const express = require('express');
const config = require('./config.json');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('<h1>Spere Gamer 24/7 Java Bot is Active!</h1>');
});

app.listen(PORT, () => {
  console.log(`[Spere Gamer Bot] Web server port ${PORT} par chal raha hai`);
});

let bot = null;
let antiAfkInterval = null;
let isReconnecting = false;

function createBot() {
  isReconnecting = false;
  console.log(`[Spere Gamer Bot] Server (${config.host}:${config.port}) se connect kar raha hoon...`);

  bot = mineflayer.createBot({
    host: config.host,
    port: Number(config.port),
    username: config.username,
    auth: 'offline',
    version: false,
    checkTimeoutInterval: 60000
  });

  // Spawn hone se pehle hi physics/movement packets ko rokna taaki invalid_player_movement na aaye
  bot.once('login', () => {
    console.log(`[Spere Gamer Bot] ${config.username} login ho gaya!`);
    if (bot.physics) {
      bot.physicsEnabled = false;
    }
  });

  bot.on('spawn', () => {
    console.log(`[Spere Gamer Bot] ${config.username} server mein spawn ho gaya!`);
    bot.physicsEnabled = false;

    // Safe Anti-AFK: Har 45 second mein sirf chat command ya arm swing karega
    clearInterval(antiAfkInterval);
    antiAfkInterval = setInterval(() => {
      if (bot && bot._client && bot._client.state === 'play') {
        bot.swingArm('right');
      }
    }, 45000);
  });

  bot.on('kicked', (reason) => {
    console.log('[Spere Gamer Bot] KICK REASON:', JSON.stringify(reason));
  });

  bot.on('end', (reason) => {
    console.log('[Spere Gamer Bot] Connection band hua:', reason);
    reconnect();
  });

  bot.on('error', (err) => {
    console.log('[Spere Gamer Bot] Error:', err.message);
  });
}

function reconnect() {
  if (isReconnecting) return;
  isReconnecting = true;
  clearInterval(antiAfkInterval);
  console.log('[Spere Gamer Bot] 45 second mein wapas try karega...');
  setTimeout(createBot, 45000);
}

createBot();
