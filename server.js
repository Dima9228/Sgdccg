// server.js — простой чат-сервер на Node.js
// Установка: npm install ws
// Запуск:    node server.js
// Затем в messenger.html укажи WS_URL = 'ws://localhost:8080'

const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8080 });
const names = new Map(); // ws -> имя

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    if (msg.type === 'join') {
      names.set(ws, msg.name || 'Гость');
      broadcast({ type: 'system', text: (names.get(ws)) + ' присоединился' });
    }

    if (msg.type === 'chat' && msg.text) {
      broadcast({ type: 'chat', from: names.get(ws) || 'Гость', text: String(msg.text).slice(0, 1000) });
    }
  });

  ws.on('close', () => {
    const n = names.get(ws);
    names.delete(ws);
    if (n) broadcast({ type: 'system', text: n + ' вышел' });
  });
});

function broadcast(data) {
  const s = JSON.stringify(data);
  wss.clients.forEach(c => { if (c.readyState === 1) c.send(s); });
}

console.log('Чат-сервер запущен: ws://localhost:8080');