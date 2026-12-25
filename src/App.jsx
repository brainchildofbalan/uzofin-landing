import { useCallback, useState } from 'react';
import { SoundProvider } from './context/SoundContext.jsx';
import Header from './components/Header.jsx';
import Preloader from './components/Preloader.jsx';
import SoundToggle from './components/SoundToggle.jsx';
import Hero from './sections/Hero.jsx';
import Partners from './sections/Partners.jsx';
import Business from './sections/Business.jsx';
import Features from './sections/Features.jsx';
import Developers from './sections/Developers.jsx';
import Support from './sections/Support.jsx';
import Future from './sections/Future.jsx';
import Footer from './sections/Footer.jsx';

export default function App() {
  const [ready, setReady] = useState(false);
  const onLoaded = useCallback(() => setReady(true), []);

  return (
    <SoundProvider>
      <a className="skip-link" href="#content">Skip to content</a>
      <Preloader onDone={onLoaded} />
      <Header />
      <main id="content">
        <Hero ready={ready} />
        <Partners />
        <Business />
        <Features />
        <Developers />
        <Support />
        <Future />
      </main>
      <Footer />
      <SoundToggle />
    </SoundProvider>
  );
}
