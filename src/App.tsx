import { MotionConfig } from 'framer-motion'
import About from './components/About'
import Achievements from './components/Achievements'
import Events from './components/Events'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Roster from './components/Roster'
import ScrollProgress from './components/ScrollProgress'
import SectionDivider from './components/SectionDivider'
import SectionTransition from './components/SectionTransition'

function App() {
  return (
    // reducedMotion="user": movement is turned off for visitors who ask their OS for less motion
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <SectionTransition />
      <Navbar />
      <main>
        <Hero />
        <SectionDivider />
        <About />
        <SectionDivider />
        <Roster />
        <SectionDivider />
        <Achievements />
        <SectionDivider />
        <Events />
      </main>
      <Footer />
    </MotionConfig>
  )
}

export default App
