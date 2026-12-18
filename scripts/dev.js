import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const processes = [
  spawn(process.execPath, ['server/index.js'], { cwd: root, stdio: 'inherit' }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host'], { cwd: root, stdio: 'inherit' })
];
let stopping = false;
let remaining = processes.length;

function stopAll(signal = 'SIGTERM') {
  if (stopping) return;
  stopping = true;
  for (const child of processes) {
    if (child.exitCode === null) child.kill(signal);
  }
}

for (const child of processes) {
  child.on('error', error => {
    console.error('Gagal menjalankan proses development:', error);
    stopAll();
  });
  child.on('exit', () => {
    remaining -= 1;
    if (!stopping) stopAll();
    if (stopping && remaining === 0) process.exit();
  });
}

process.on('SIGINT', () => stopAll('SIGINT'));
process.on('SIGTERM', () => stopAll('SIGTERM'));
