import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { copyFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'fs'
import { join } from 'path'

// Custom plugin to copy all assets
const copyAssetsPlugin = () => {
  return {
    name: 'copy-assets',
    writeBundle() {
      const srcAssetsDir = 'src/assets'
      const distAssetsDir = 'dist/assets/images'
      
      if (!existsSync(distAssetsDir)) {
        mkdirSync(distAssetsDir, { recursive: true })
      }
      
      const copyRecursive = (src: string, dest: string) => {
        const items = readdirSync(src)
        items.forEach(item => {
          const srcPath = join(src, item)
          const destPath = join(dest, item)
          
          if (statSync(srcPath).isDirectory()) {
            if (!existsSync(destPath)) {
              mkdirSync(destPath, { recursive: true })
            }
            copyRecursive(srcPath, destPath)
          } else {
            // Only copy image files
            if (/\.(svg|png|jpg|jpeg|gif|webp|ico)$/i.test(item)) {
              copyFileSync(srcPath, destPath)
            }
          }
        })
      }
      
      copyRecursive(srcAssetsDir, distAssetsDir)
    }
  }
}

export default defineConfig({
  plugins: [react(), copyAssetsPlugin()],
  assetsInclude: ['**/*.svg', '**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif'],
  esbuild: {
  drop: ['console', 'debugger'],
},
  build: {
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (/\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i.test(assetInfo.name)) {
            return `assets/images/[name].[hash][extname]`
          }
          return `assets/[name].[hash][extname]`
        }
      }
    }
  }
})
