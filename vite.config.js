import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The public site address (share links, link previews). Netlify sets it in netlify.toml;
// a local copy can set it in a .env file (never committed). Default: the live site.
process.env.VITE_SITE_URL ||= 'https://housebarty.com/'

export default defineConfig({ base: './', plugins: [react()] })
