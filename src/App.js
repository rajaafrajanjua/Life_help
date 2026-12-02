import { useState } from 'react';
import './App.css';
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
import LeadForm from './components/LeadForm';

const LEAD_SUBMITTED_KEY = 'policy-cove-lead-submitted';

function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [showWebsite, setShowWebsite] = useState(() => {
    try {
      return sessionStorage.getItem(LEAD_SUBMITTED_KEY) === '1';
    } catch {
      return false;
    }
  });

  function completeLeadForm() {
    try {
      sessionStorage.setItem(LEAD_SUBMITTED_KEY, '1');
    } catch {
      // The successful submission still unlocks the current page.
    }
    window.history.replaceState(window.history.state, '', '/');
    window.scrollTo({ top: 0, behavior: 'instant' });
    setShowWebsite(true);
  }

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
      {!showWebsite && <LeadForm onContinue={completeLeadForm} />}
    </>
  );
}

export default App;
