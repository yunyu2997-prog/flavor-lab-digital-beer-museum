import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import App from './App'
import './styles.css'
import './exhibits.css'
import './atlas.css'
import './tavern.css'

const root = createRoot(document.getElementById('root'))
const mount = (page) => root.render(<MotionConfig reducedMotion="user">{page}</MotionConfig>)
const api = document.querySelector('meta[name="museum-api"]')?.content
if (api && location.protocol !== 'file:') {
  mount(
    <div className="new-hall-loading" role="status">
      正在布展…
    </div>
  )
  import('./cloud/OnlineMuseum').then(({ default: OnlineMuseum }) => mount(<OnlineMuseum base={api} />))
} else mount(<App />)
import './flavor.css'
import './world.css'
import './workshop.css'
import './trends.css'
import './brands.css'
import './mbti.css'
import './buddy.css'
import './cellar.css'
import './mobile/mobile.css'
