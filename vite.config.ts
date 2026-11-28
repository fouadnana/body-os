import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {VitePWA} from 'vite-plugin-pwa'

export default defineConfig({
  base:'/body-os/',
  plugins:[
    react(),
    VitePWA({
      registerType:'autoUpdate',
      injectRegister:false,
      includeAssets:['apple-touch-icon.png'],
      workbox:{
        cleanupOutdatedCaches:true,clientsClaim:true,skipWaiting:true,
        globPatterns:['**/*.{js,css,html,woff2,svg}', '!*.svg']
      },
      manifest:{
        name:'BODY OS — AI CUT',
        short_name:'BODY OS',
        description:'Coach adaptatif musculation, nutrition, progression et L5-S1.',
        theme_color:'#081522',
        background_color:'#081522',
        display:'standalone',
        start_url:'./',
        icons:[
          {src:'pwa-192.png',sizes:'192x192',type:'image/png'},
          {src:'pwa-512.png',sizes:'512x512',type:'image/png'},
          {src:'maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}
        ]
      }
    })
  ],
  build:{
    rollupOptions:{
      output:{
        manualChunks(id){
          if(!id.includes('node_modules')) return
          if(id.includes('/react/')||id.includes('/react-dom/')||id.includes('/scheduler/')) return 'react-vendor'
          if(id.includes('/recharts/')||id.includes('/d3-')||id.includes('/victory-vendor/')||id.includes('/internmap/')) return 'charts-vendor'
          return 'vendor'
        }
      }
    }
  }
})
