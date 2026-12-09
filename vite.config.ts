import { defineConfig } from 'vite';

// Two pages: the game and the brawl prototype.
export default defineConfig({ build: { rolldownOptions: { input: ['index.html', 'proto.html'] } } });
