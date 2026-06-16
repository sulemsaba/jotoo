const { spawn } = require('child_process');
const path = require('path');

const child = spawn('npx', ['vite', '--host', '--port', '3001'], {
  cwd: __dirname,
  stdio: 'inherit',
  detached: false,
});

child.on('error', (err) => {
  console.error('Failed to start Vite:', err);
});

child.on('exit', (code) => {
  console.log('Vite exited with code:', code);
  process.exit(code || 0);
});

process.on('SIGTERM', () => {
  child.kill('SIGTERM');
});

process.on('SIGINT', () => {
  child.kill('SIGINT');
});
