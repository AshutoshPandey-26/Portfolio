import Identity from './components/Identity'
import Footer from './components/Footer'
import Work from './components/Work'
import { createRoot } from 'react-dom/client'
import { usePreference } from './motion'
import { Header } from './components/Interface'
import Hero from './components/Hero'
import Atmosphere from './components/Atmosphere'
import './styles.css'

function App() {
  const [still, toggleStill] = usePreference(
    'ashuu.still',
    matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [lite, toggleLite] = usePreference('ashuu.lite', false)
  const simple = still || lite

  return (
    <div className={still ? 'still' : lite ? 'lite' : ''}>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Atmosphere still={still} simple={simple} />
      <Header {...{ still, lite, toggleLite, toggleStill }} />
      <main>
        <Hero still={still} simple={simple} />
        <Work still={still} />
        <Identity simple={simple} />
      </main>
      <Footer simple={simple} />
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
