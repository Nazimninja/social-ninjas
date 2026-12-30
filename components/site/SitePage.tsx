import React, { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { startActor } from './actor';
import { onTap } from './films';
import { nav, places, startSite } from './site';
/* All looks are loaded here together (about 4 KB more), so a static page is already right before its own code arrives */
import './site.css';
import './proof.css';
import './faq.css';
import './scene.css';
import '../../pages/home/home.css';
import '../../pages/home/house.css';
import '../../pages/home/live/live.css';
import '../../pages/business/business.css';
import '../../pages/services/services.css';
import '../../pages/services/detail.css';
import '../../pages/contact/contact.css';
import '../../pages/results/results.css';
import '../../pages/results/study.css';
import '../../pages/samples/samples.css';
import '../../pages/about/about.css';
import '../../pages/blog/blog.css';
import '../../pages/blog/post.css';
import '../../pages/more/more.css';

/* Wraps a page in the new look: starts the menu (and the page's own movement, if it has any), and puts
   the visitor at the top, or with the back button at the place they left. */
const SitePage: React.FC<{ children: React.ReactNode; start?: (root: HTMLElement) => () => void }> = ({ children, start }) => {
  const box = useRef<HTMLDivElement>(null);
  const path = useLocation().pathname;
  const [firstLoad] = useState(() => !!document.querySelector('#root > .sn')); // the static page is still there

  useLayoutEffect(() => {
    const root = box.current!.querySelector<HTMLElement>('.sn')!;
    const site = startSite(root, path), move = () => [start?.(root), startActor(root)];
    let stops = move();
    onTap(() => { stops.forEach(f => f?.()); stops = move(); });
    const back = nav.back;
    let again = 0;
    if (!firstLoad && !location.hash) {
      const put = () => window.scrollTo({ top: back ? places[path] || 0 : 0, behavior: 'instant' });
      put();
      // Once more a moment later: the browser may still be gliding to the spot it remembered itself
      again = requestAnimationFrame(() => { again = requestAnimationFrame(put); });
    }
    return () => { cancelAnimationFrame(again); onTap(null); site(); stops.forEach(f => f?.()); };
  }, []);

  return <div ref={box} className="w-full">{children}</div>;
};

export default SitePage;
