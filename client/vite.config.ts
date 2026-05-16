import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const basename = '/consus-automation';

export default defineConfig({
  base: `${basename}/`,
  plugins: [react()],
  build: {
    outDir: './build'
  },
  server: {
    proxy: {
      [`${basename}/api`]: {
        target: 'http://localhost:5050',
        changeOrigin: true,
        secure: false,
      }
    }
  },
});
