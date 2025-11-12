import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  server: {
    port: 5173,
    open: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  build: {
    target: 'es2020',
    outDir: '../dist',
    minify: 'terser',
  },
  optimizeDeps: {
    include: ['sql.js'],
  },
  assetsInclude: ['**/*.wasm'],
  plugins: [
    {
      name: 'wasm-loader',
      configureServer(server) {
        return () => {
          server.middlewares.use((req, res, next) => {
            if (req.url.endsWith('.wasm')) {
              res.setHeader('Content-Type', 'application/wasm');
            }
            next();
          });
        };
      },
    },
  ],
});
