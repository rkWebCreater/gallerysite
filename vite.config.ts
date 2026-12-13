import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { galleryEditorPlugin } from './vite-plugins/galleryEditorPlugin';

export default defineConfig({
  plugins: [react(), galleryEditorPlugin()],
});
