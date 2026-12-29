// 标准构建按需读取 public 中的静态展品。便携版使用同一批 WebGL 预览的内嵌副本。
const packed = document.getElementById('museum-views')
const images = packed ? JSON.parse(packed.textContent) : null
export function exhibitImage(id, folder = 'posters') {
  const path = folder + '/' + id + '.webp'
  return images?.[path] ?? './' + path
}
