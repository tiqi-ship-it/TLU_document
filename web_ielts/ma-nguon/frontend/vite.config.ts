import { cpSync, existsSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Chép dữ liệu do scripts/export_static.py tạo (web-data/) vào bản web tĩnh. */
function copyWebData(): Plugin {
  return {
    name: 'copy-web-data',
    closeBundle() {
      if (!existsSync('web-data')) {
        throw new Error('Chưa có web-data/. Chạy "python scripts/export_static.py" trước.');
      }
      cpSync('web-data', 'dist-web/data', { recursive: true });
    },
  };
}

// "npm run build" tạo bản chạy cùng máy chủ FastAPI; "npm run build:web" tạo bản tĩnh
// cho GitHub Pages, dùng đường dẫn tương đối nên đặt ở thư mục nào cũng chạy.
export default defineConfig(({ mode }) => {
  const web = mode === 'web';
  return {
    base: web ? './' : '/',
    plugins: [react(), tailwindcss(), ...(web ? [copyWebData()] : [])],
    server: {
      host: '127.0.0.1',
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: web ? 'dist-web' : 'dist',
      emptyOutDir: true,
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('lucide-react')) return 'icons';
              return 'vendor';
            }
            return undefined;
          },
        },
      },
    },
  };
});
