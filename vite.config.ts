/// <reference types='vitest' />
/// <reference types='vite/client' />

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { env } from 'node:process';

const pullRequest = env.GITHUB_REF?.match(/^refs\/pull\/(\d+)\/merge$/);
const repositoryName = env.GITHUB_REPOSITORY?.split('/')[1];
const base = pullRequest && repositoryName ? `/${repositoryName}/${pullRequest[1]}/` : '/';

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? base : '/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
  },
}));
