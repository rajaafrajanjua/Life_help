import { useState } from 'react';
import './App.css';
import FakePage503 from './components/FakePage503';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import WhyUs from './components/WhyUs';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import Disclaimer from './components/Disclaimer';
import Footer from './components/Footer';
import FloatingCall from './components/FloatingCall';
import BookingModal from './components/BookingModal';

// ─────────────────────────────────────────────
// SET TO false  →  shows real website
// SET TO true   →  shows fake 503 error page
// ─────────────────────────────────────────────
const SHOW_503 = false;

function App() {
  const [bookingOpen, setBookingOpen] = useState(false);

  if (SHOW_503) return <FakePage503 />;

  return (
    <>
      <Navbar onBook={() => setBookingOpen(true)} />
      <main>
        <Hero onBook={() => setBookingOpen(true)} />
        <About />
        <Services onBook={() => setBookingOpen(true)} />
        <WhyUs onBook={() => setBookingOpen(true)} />
        <FAQ />
        <Contact onBook={() => setBookingOpen(true)} />
      </main>
      <Disclaimer />
      <Footer />
      <FloatingCall onBook={() => setBookingOpen(true)} />
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </>
  );
}

export default App;
