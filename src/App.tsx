import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Roster from './components/Roster'

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Roster />
      </main>
      <Footer />
    </>
  )
}

export default App
