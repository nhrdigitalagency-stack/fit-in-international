import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

const ROOT_DIR = import.meta.dirname;

export default defineConfig(({ isSsrBuild }) => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Removes unoptimized workspace attachments (raw multi-MB uploads/PDFs/videos) from
      // production dist/ output while leaving workspace public/assets/aistudio intact.
      {
        name: 'prune-raw-aistudio-from-dist',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error || isSsrBuild) {
            return;
          }
          const rawAiStudioDist = path.resolve(ROOT_DIR, 'dist/assets/aistudio');
          if (fs.existsSync(rawAiStudioDist)) {
            fs.rmSync(rawAiStudioDist, { recursive: true, force: true });
          }
          // Remove .gitkeep placeholders from production dist/
          const removeGitkeep = (dir: string) => {
            if (!fs.existsSync(dir)) return;
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
              const full = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                removeGitkeep(full);
              } else if (entry.name === '.gitkeep') {
                fs.rmSync(full, { force: true });
              }
            }
          };
          removeGitkeep(path.resolve(ROOT_DIR, 'dist'));
        },
      },
    ],
    ssr: {
      noExternal: ['lucide-react'],
    },
    build: {
      rollupOptions: isSsrBuild
        ? {}
        : {
            output: {
              manualChunks(id) {
                if (
                  id.includes('node_modules/react') ||
                  id.includes('node_modules/react-dom') ||
                  id.includes('node_modules/react-router')
                ) {
                  return 'react-vendor';
                }
                if (id.includes('node_modules/gsap')) {
                  return 'gsap-vendor';
                }
                if (id.includes('node_modules/lenis')) {
                  return 'lenis-vendor';
                }
                if (id.includes('node_modules/lucide-react')) {
                  return 'icons-vendor';
                }
                return undefined;
              },
            },
          },
    },
    resolve: {
      alias: {
        '@': path.resolve(ROOT_DIR, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
