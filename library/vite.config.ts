import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/paper_library/',
  server: {
    // 논문 노트(../papers/<id>/README.md)를 개발 서버에서도 읽을 수 있게 저장소 루트를 허용한다.
    fs: { allow: ['..'] },
  },
})
