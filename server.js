const { spawn } = require('child_process');
const path = require('path');
const bridgePath = path.join(__dirname, 'public', 'bridge', 'forza-telemetry-bridge.js');
const child = spawn(process.execPath, [bridgePath], { stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
