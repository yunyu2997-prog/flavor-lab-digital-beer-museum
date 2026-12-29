import { BarChart3, Library, Beer, FlaskConical, Package } from 'lucide-react'

const brew = [
  ['workshop', '微缩酿造工坊', '#/brewing', FlaskConical],
  ['containers', '容器对比实验台', '#/brewing?lab=containers', Package],
]
const tavern = [
  ['cellar', '瓶盖集邮墙', '#/tavern', Library],
  ['trends', '人气风向标', '#/tavern?view=trends', BarChart3],
  ['flight', '三杯品鉴酒头', '#/tavern?view=flight', Beer],
]
export default function HallSwitch({ route }) {
  const options = route.page === 3 ? brew : tavern
  return (
    <nav className="sub-gallery" aria-label={route.page === 3 ? '酿造子展厅' : '酒馆子展厅'}>
      {options.map(([id, name, to, Icon]) => (
        <a href={to} key={id} aria-current={id === route.view ? 'page' : undefined}>
          <Icon size={16} />
          {name}
        </a>
      ))}
    </nav>
  )
}
