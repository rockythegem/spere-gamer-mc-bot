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

function createBot() {
  console.log(`[Spere Gamer Bot] Server (${config.host}:${config.port}) se connect kar raha hoon...`);

  bot = mineflayer.createBot({
    host: config.host,
    port: Number(config.port),
    username: config.username,
    auth: 'offline' // Aternos Cracked ON hona zaroori hai
  });

  bot.on('spawn', () => {
    console.log(`[Spere Gamer Bot] ${config.username} server mein join ho gaya!`);

    // Anti-AFK: Har 25 second mein jump aur move karega
    clearInterval(antiAfkInterval);
    antiAfkInterval = setInterval(() => {
      if (bot) {
        bot.setControlState('jump', true);
        setTimeout(() => {
          if (bot) bot.setControlState('jump', false);
        }, 500);
      }
    }, 25000);
  });

  bot.on('kicked', (reason) => {
    console.log('[Spere Gamer Bot] Kick ho gaya:', reason);
  });

  bot.on('end', () => {
    console.log('[Spere Gamer Bot] Connection band ho gaya. 15 second mein wapas join karega...');
    clearInterval(antiAfkInterval);
    setTimeout(createBot, 15000);
  });

  bot.on('error', (err) => {
    console.log('[Spere Gamer Bot] Error:', err.message);
  });
}

createBot();
