import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // 根据构建模式动态设置base路径
  const getBasePath = () => {
    // 生产构建模式使用/pytest/mock/
    if (command === 'build') {
      return '/pytest/mock';
    }
    
    // 开发模式使用根路径
    return '';
  };

  const basePath = getBasePath();

  return {
    plugins: [react()],
    // 通过define将basePath注入到应用中
    define: {
      __APP_BASE_PATH__: JSON.stringify(basePath)
    },
    // 动态设置base路径
    base: basePath ? basePath + '/' : '/',
    server: {
      host: '0.0.0.0',
      port: 3000,
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    build: {
      // 生产构建时的输出目录
      outDir: 'dist',
      // 设置资源路径
      assetsDir: 'assets',
    }
  };
}); 