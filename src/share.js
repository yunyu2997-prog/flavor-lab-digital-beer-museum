export function downloadBlob(blob, name) {
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 4000)
}
export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const focus = document.activeElement
    const fallback = document.createElement('textarea')
    fallback.value = text
    fallback.readOnly = true
    fallback.style.cssText = 'position:fixed;left:-5000px;top:0'
    document.body.appendChild(fallback)
    fallback.focus()
    fallback.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      fallback.remove()
      focus?.focus({ preventScroll: true })
    }
  }
}
