import { useRef, useEffect, useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
export default function Dialog({ title, sub, onClose, children, kind }) {
  const ref = useRef()
  const name = useId()
  const reduce = useReducedMotion()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={'mbti-dialog mbti-' + kind}
      aria-labelledby={name}
      onCancel={(event) => {
        // 内层酒标预览的 Esc 不能越过这一层，再关掉外面的开杯记录。
        if (event.target === event.currentTarget) onClose()
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      <motion.div
        className="mbti-dialog-body"
        initial={reduce ? false : { opacity: 0.2, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <header className="mbti-dialog-head">
          <div>
            <h2 id={name} className="display-type">
              {title}
            </h2>
            {sub && <p>{sub}</p>}
          </div>
          <button className="m-icon-btn" type="button" onClick={onClose} aria-label="关闭弹窗">
            <X size={21} />
          </button>
        </header>
        {children}
      </motion.div>
    </dialog>
  )
}
