import { useId, useLayoutEffect, useRef, useState } from 'react'
import { motion, useDragControls, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import Icon from './MobileIcon'

// 原生 dialog 保留焦点、遮罩和返回键行为。只有抓手接管拖拽，内容区可以独立滚动。
export default function MobileSheet({ title, children, footer, onClose, kind = '' }) {
  const ref = useRef(null)
  const id = useId()
  const controls = useDragControls()
  const still = useReducedMotion()
  const [leaving, leave] = useState(false)
  const dismiss = () => (still ? onClose() : leave(true))
  useLayoutEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    const viewport = window.visualViewport
    function place() {
      const height = viewport?.height || window.innerHeight
      const offset = viewport?.offsetTop || 0
      dialog.style.setProperty('--m-visible', height + 'px')
      dialog.style.setProperty('--m-keyboard', Math.max(0, window.innerHeight - height - offset) + 'px')
    }
    place()
    dialog.showModal()
    viewport?.addEventListener('resize', place)
    viewport?.addEventListener('scroll', place)
    return () => {
      viewport?.removeEventListener('resize', place)
      viewport?.removeEventListener('scroll', place)
      dialog.close()
      if (previous?.isConnected) previous.focus?.({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className="m-sheet"
      data-sheet={kind}
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss()
      }}
    >
      <motion.section
        className="m-sheet-card"
        initial={still ? false : { y: '100%' }}
        animate={{ y: leaving ? '100%' : 0 }}
        transition={{ duration: still ? 0 : leaving ? 0.19 : 0.29, ease: [0.2, 0.8, 0.24, 1] }}
        onAnimationComplete={() => {
          if (leaving) onClose()
        }}
        drag={still ? false : 'y'}
        dragListener={false}
        dragControls={controls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.65 }}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          if (info.offset.y > 80 || (info.offset.y > 15 && info.velocity.y > 630)) dismiss()
        }}
      >
        <div
          className="m-grip"
          aria-hidden="true"
          onPointerDown={(e) => {
            if (!still) controls.start(e)
          }}
        >
          <span />
        </div>
        <header className="m-sheet-heading">
          <h2 id={id}>{title}</h2>
          <button className="m-circle" type="button" onClick={dismiss} aria-label="关闭抽屉">
            <Icon as={X} />
          </button>
        </header>
        <div className="m-sheet-scroll">{children}</div>
        {footer && <footer className="m-sheet-footer">{footer}</footer>}
      </motion.section>
    </dialog>
  )
}
