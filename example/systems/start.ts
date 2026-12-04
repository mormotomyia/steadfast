// SYSTEMS: how to get a fresh, running product. In a real setup this would
// start a container image; here it starts the server as a process.
//
// Every scenario gets its own system, so scenarios never share data.

import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export type System = { baseURL: string; stop(): Promise<void> };

export async function startSystem(): Promise<System> {
  const server = fileURLToPath(new URL('../code/server.js', import.meta.url));
  const child = spawn(process.execPath, [server], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const baseURL = await new Promise<string>((resolve, reject) => {
    child.once('exit', (code) => reject(new Error(`system exited with ${code}`)));
    child.stdout!.on('data', (chunk) => {
      const m = /listening on (\S+)/.exec(String(chunk));
      if (m) resolve(m[1]);
    });
  });
  return {
    baseURL,
    stop: async () => {
      child.removeAllListeners('exit');
      child.kill();
    },
  };
}

// The guests the scenarios talk about. Their accounts are created through the
// product's public action (interface: setup.create-account), so the data is
// valid by construction.
const guests: Record<string, { username: string; password: string }> = {
  Gunther: { username: 'gunther', password: 'gunther-test-password' },
  Sebastian: { username: 'sebastian', password: 'sebastian-test-password' },
};

/** The test credentials of a known guest. Creates nothing. */
export function credentialsOf(name: string) {
  const guest = guests[name];
  if (!guest) throw new Error(`Unknown guest '${name}'. Known: ${Object.keys(guests).join(', ')}`);
  return guest;
}

/** Creates the guest's account through the product's public action. Does only that. */
export async function createAccount(system: System, name: string) {
  const res = await fetch(new URL('/api/accounts', system.baseURL), {
    method: 'POST',
    body: JSON.stringify({ ...credentialsOf(name), name }),
  });
  if (res.status !== 201) throw new Error(`Could not create account for ${name}: ${res.status}`);
}
