import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { galleryEditorPlugin, videoPosterSyncPlugin } from './vite-plugins/galleryEditorPlugin';

export default defineConfig({
  plugins: [react(), videoPosterSyncPlugin(), galleryEditorPlugin()],
});
