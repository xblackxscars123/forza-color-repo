/**
 * Forza Telemetry Bridge - Standalone
 * 
 * Bridges UDP telemetry from Forza Horizon 5/6 to WebSocket clients.
 * Run with: node forza-telemetry-bridge.js
 * 
 * Requirements: Node.js 18+, ws, dgram (built-in)
 * Install: npm install ws
 * 
 * This script auto-installs the 'ws' dependency if it is missing.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ── Self-install guard: ensure 'ws' is available before requiring it ──
function ensureWs() {
  try {
    require.resolve('ws');
  } catch (e) {
    console.log('[Forza Bridge] Dependency "ws" not found — installing automatically...');
    try {
      execSync('npm install ws --no-audit --no-fund', { stdio: 'inherit', cwd: __dirname });
      console.log('[Forza Bridge] "ws" installed successfully.');
    } catch (err) {
      console.error('[Forza Bridge] Failed to auto-install "ws". Please run: npm install ws');
      process.exit(1);
    }
  }
}
ensureWs();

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

// Keepalive: ping clients every 30s, terminate unresponsive ones
const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) {
      console.log(`[Forza Bridge] Terminating unresponsive client`);
      return ws.terminate();
    }
    ws.isAlive = false;
    try { ws.ping(); } catch { /* ignore */ }
  });
}, 30000);

wss.on('close', () => {
  clearInterval(heartbeat);
});

wss.on('connection', (ws) => {
  ws.isAlive = true;
  console.log(`[Forza Bridge] WebSocket client connected (${wss.clients.size} total)`);

  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('close', () => {
    console.log(`[Forza Bridge] WebSocket client disconnected (${wss.clients.size} total)`);
  });

  ws.on('error', (err) => {
    console.error(`[Forza Bridge] WebSocket error:`, err.message);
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
