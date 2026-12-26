import React, { useLayoutEffect, useRef, useState } from 'react';
import { useNavigationType } from 'react-router-dom';
import SEO from '../components/SEO';
import HomeView from './home/HomeView';
import { place, startHome, wantsFilm } from './home/film';
import './home/home.css';

/* How far the static page's opening movement had got when React took over, so it doesn't play twice */
const openingSoFar = () => {
  const h1 = document.querySelector('#root > .snh h1');
  const t = h1?.getAnimations?.()[0]?.currentTime;
  return h1 ? (typeof t === 'number' ? t : 5000) : 0;
};

const Home: React.FC = () => {
  const box = useRef<HTMLDivElement>(null);
  const [className] = useState(() => (wantsFilm() ? 'js film' : 'js'));
  const [firstLoad] = useState(() => !!document.querySelector('#root > .snh')); // the static page is still there
  const [style] = useState(() => ({ '--gone': `${Math.round(openingSoFar())}ms` }) as React.CSSProperties);

  const back = useNavigationType() === 'POP';

  useLayoutEffect(() => {
    const stop = startHome(box.current!.querySelector<HTMLElement>('.snh')!);
    // Coming from another page: start at the top, or with the back button at the place they left
    if (firstLoad || location.hash) return stop;
    const top = back ? place.y : 0, put = () => window.scrollTo({ top, behavior: 'instant' });
    put();
    // Once more a moment later: the browser may still be gliding to the spot it remembered itself
    const again = requestAnimationFrame(() => requestAnimationFrame(put));
    return () => { cancelAnimationFrame(again); stop(); };
  }, []);

  return (
    <div ref={box} className="w-full">
      <SEO
        title="AI Performance Marketing Agency | Social Ninja's"
        description="Social Ninja's makes your content, runs your ads and answers your leads, for clinics, med spas and growing businesses worldwide. Book a free call."
      />
      <HomeView className={className} style={style} />
    </div>
  );
};

export default Home;
