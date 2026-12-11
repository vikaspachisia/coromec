/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';

// First run: create .env from .env.example so the app points at the local Medplum stack.
const envFile = join(import.meta.dirname, '.env');
if (!existsSync(envFile)) {
  copyFileSync(join(import.meta.dirname, '.env.example'), envFile);
}

export default defineConfig({
  // Only these prefixes are exposed to browser code.
  envPrefix: ['MEDPLUM_', 'RECAPTCHA_'],
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true, // the local Medplum server allows this origin only (docker-compose.yml)
  },
  preview: { port: 4173, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
