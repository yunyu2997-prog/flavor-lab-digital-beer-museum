// 同一个图标尺度供两条导航、表单、列表和底部抽屉使用。
export default function MobileIcon({ as: Symbol, size = 16, ...props }) {
  return <Symbol aria-hidden="true" className="m-icon" size={size} strokeWidth={1.75} {...props} />
}
