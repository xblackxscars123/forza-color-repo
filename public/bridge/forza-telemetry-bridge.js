/**
 * Forza Telemetry Bridge - Standalone
 * 
 * Bridges UDP telemetry from Forza Horizon 5/6 to WebSocket clients.
 * Run with: node forza-telemetry-bridge.js
 * 
 * Requirements: Node.js 18+, ws, dgram (built-in)
 * Install: npm install ws
 */

const dgram = require('dgram');
const { WebSocketServer } = require('ws');

const UDP_PORT = parseInt(process.env.FORZA_UDP_PORT) || 5300;
const WS_PORT = parseInt(process.env.FORZA_WS_PORT) || 8080;

const udpSocket = dgram.createSocket('udp4');
const wss = new WebSocketServer({ port: WS_PORT });
const forwarders = [];

console.log(`[Forza Bridge] Starting...`);
console.log(`[Forza Bridge] UDP port: ${UDP_PORT}`);
console.log(`[Forza Bridge] WebSocket port: ${WS_PORT}`);

udpSocket.on('message', (msg, rinfo) => {
  if (wss) {
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(msg);
      }
    });
  }

  forwarders.forEach((f) => {
    udpSocket.send(msg, f.port, f.ip);
  });
});

udpSocket.on('listening', () => {
  const address = udpSocket.address();
  console.log(`[Forza Bridge] UDP listening on ${address.address}:${address.port}`);
});

udpSocket.bind(UDP_PORT);

wss.on('connection', (ws) => {
  console.log(`[Forza Bridge] WebSocket client connected`);
  ws.on('close', () => {
    console.log(`[Forza Bridge] WebSocket client disconnected`);
  });
});

wss.on('listening', () => {
  console.log(`[Forza Bridge] WebSocket server listening on port ${WS_PORT}`);
  console.log(`[Forza Bridge] Ready!`);
  console.log(`[Forza Bridge] Make sure Forza Data Out is set to:`);
  console.log(`[Forza Bridge]   IP: 127.0.0.1`);
  console.log(`[Forza Bridge]   Port: ${UDP_PORT}`);
  console.log(`[Forza Bridge]   Format: Dash`);
});

process.on('SIGINT', () => {
  console.log(`[Forza Bridge] Shutting down...`);
  udpSocket.close();
  wss.close();
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  console.error(`[Forza Bridge] Error:`, err.message);
});
