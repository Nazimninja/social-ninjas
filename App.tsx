
import React, { useEffect, useRef, useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType, Navigate } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/PageTransition';
import SmoothScroll from './components/SmoothScroll';
import { nav } from './components/site/site';
import { pageView, watchVisitor } from './lib/track';
import { officialUrl } from './lib/address';

// The pages for one kind of business: /clinic-marketing and so on (pages/business/words.ts)
const KINDS = ['clinic', 'car-dealer', 'restaurant', 'salon', 'real-estate'];
// Not lazy: these pages are already on screen as static HTML and must not flash a loading screen
import Home from './pages/Home';
import Services from './pages/Services';

// Pages in the new look that load when needed. ready() fetches the page the visitor opens first before React starts, so the
// static page that is already on screen is not replaced by a loading screen. Its code is kept, so it then shows at once.
const page = (load: () => Promise<{ default: React.ComponentType }>) => {
  let code: { default: React.ComponentType } | null = null;
  const get = () => load().then(m => (code = m));
  const Later = lazy(get);
  const Page: React.FC = () => (code ? <code.default /> : <Later />);
  return { Page, get };
};
const about = page(() => import('./pages/About')), contact = page(() => import('./pages/Contact')), results = page(() => import('./pages/CaseStudies'));
const samples = page(() => import('./pages/ReelsPortfolio')), blog = page(() => import('./pages/Blog'));
const service = page(() => import('./pages/ServiceDetail')), study = page(() => import('./pages/CaseStudyDetail')), post = page(() => import('./pages/BlogPost'));
const business = page(() => import('./pages/Business'));
const { Page: Business } = business, { Page: ServiceDetail } = service, { Page: CaseStudyDetail } = study, { Page: BlogPost } = post, { Page: About } = about, { Page: Contact } = contact, { Page: CaseStudies } = results, { Page: ReelsPortfolio } = samples, { Page: Blog } = blog;
const tools = page(() => import('./pages/Tools')), products = page(() => import('./pages/AIProducts')), product = page(() => import('./pages/AIProductLanding'));
const growth = page(() => import('./pages/GrowthSystems')), careers = page(() => import('./pages/Careers')), promo = page(() => import('./pages/promo/LeadAutomation'));
const privacy = page(() => import('./pages/PrivacyPolicy')), terms = page(() => import('./pages/Terms')), missing = page(() => import('./pages/NotFound'));
const { Page: Tools } = tools, { Page: AIProducts } = products, { Page: AIProductLanding } = product, { Page: GrowthSystems } = growth, { Page: Careers } = careers, { Page: LeadAutomation } = promo, { Page: PrivacyPolicy } = privacy, { Page: Terms } = terms, { Page: NotFound } = missing;
const FIRST: Record<string, { get: () => Promise<unknown> }> = {
  '/about': about, '/contact': contact, '/case-studies': results, '/samples': samples, '/blog': blog, '/tools': tools, '/ai-products': products,
  '/growth-systems': growth, '/careers': careers, '/promo/ai-lead-handling': promo, '/privacy': privacy, '/terms': terms, '/404': missing,
};
const BELOW: [RegExp, { get: () => Promise<unknown> }][] = [[/^\/services\/./, service], [/^\/case-studies\/./, study], [/^\/blog\/./, post], [/^\/ai-products\/./, product], [/^\/[a-z-]+-marketing(\/|$)/, business]];
export const ready = (path: string): Promise<unknown> => (BELOW.find(([at]) => at.test(path))?.[1] ?? FIRST[path.replace(/\/+$/, '')])?.get().catch(() => {}) ?? Promise.resolve();
// Once the first page is quiet, fetch the pages of the menu, so a click never waits
const fetchMenu = async () => {
  if ((navigator as any).connection?.saveData) return;
  for (const p of [contact, results, samples, about, service, blog]) await p.get().catch(() => {});
};

const ExternalRedirect: React.FC<{ to: string }> = ({ to }) => {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return (
    <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-white">
      <p className="text-sm text-neutral-400">Redirecting to tool...</p>
    </div>
  );
};

const Admin = lazy(() => import('./pages/Admin'));

// Fit Ninja workout app
const FitNinjaApp = lazy(() => import('./pages/app/AppLayout'));

const ChatBot = lazy(() => import('./components/ChatBot'));
const WhatsAppWidget = lazy(() => import('./components/WhatsAppWidget'));

// Premium Loading State
const LoadingFallback = () => (
  <div className="sn-loader">
    <div className="relative w-20 h-20">
      <div className="absolute inset-0 rounded-full border-2 border-brand-primary/20"></div>
      <div className="absolute inset-0 rounded-full border-2 border-brand-primary border-t-transparent animate-spin"></div>
      <div className="absolute inset-6 rounded-full bg-brand-primary/20 animate-pulse"></div>
    </div>
    <div className="flex flex-col items-center gap-2">
      <span style={{fontFamily:"'Bricolage Grotesque',sans-serif",fontWeight:700,letterSpacing:"0.12em",fontSize:13,color:"rgba(255,255,255,0.9)"}}>SOCIAL NINJA'S</span>
      <span className="text-brand-primary text-[10px] uppercase tracking-[0.3em]">System Loading</span>
    </div>
  </div>
);

// Every public page has the new look: its own top bar and footer (components/site/Parts.tsx) and its own place on the page
// (components/site/SitePage.tsx). Only the admin area, the workout app and the forwarding links to the tools do not.
const isNewLook = (path: string | null) => path !== null && !/^\/(admin|app|standalone-crm)(\/|$)|^\/tools\/./.test(path);

// Scroll to top and track SPA page views on route change or hash navigation
const ScrollToTop = () => {
  const { pathname, hash, search } = useLocation();
  const from = useRef<string | null>(null);

  useEffect(() => {
    const previous = from.current;
    from.current = pathname;
    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else if (isNewLook(pathname)) {
      // SitePage puts the visitor at the right place
    } else if (isNewLook(previous)) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo(0, 0);
    }

  }, [pathname, hash, search]);

  // Count the page a moment later, when its own title is in place. A jump inside a page (#) is not a new page.
  useEffect(() => {
    const t = setTimeout(pageView, 300);
    return () => clearTimeout(t);
  }, [pathname, search]);
  useEffect(watchVisitor, []);

  return null;
}

// Wrapper to animate routes
const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      {/* @ts-ignore - Key is required for AnimatePresence to trigger transitions */}
      <Routes location={location} key={location.pathname}>
        {/* Pages in the new look. No PageTransition here: its transform would break the fixed top bar */}
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/performance-marketing" element={<Navigate to="/services/paid-ads" replace />} />
        <Route path="/services/creative-studio" element={<Navigate to="/services/content-production" replace />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        {KINDS.map(k => <Route key={k} path={`/${k}-marketing`} element={<Business />} />)}
        <Route path="/growth-systems" element={<GrowthSystems />} />
        <Route path="/promo/ai-lead-handling" element={<LeadAutomation />} />
        <Route path="/ai-products" element={<AIProducts />} />
        <Route path="/ai-products/:id" element={<AIProductLanding />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/tools/whatsapp-link-generator" element={<ExternalRedirect to="https://linkwa.in/" />} />
        <Route path="/tools/us-take-home-pay-calculator" element={<ExternalRedirect to="https://salary.socialninjas.in/salary-calculator/" />} />
        <Route path="/tools/hourly-to-salary-calculator" element={<ExternalRedirect to="https://salary.socialninjas.in/" />} />
        <Route path="/tools/mortgage-rate-calculator" element={<ExternalRedirect to="https://mortgage.socialninjas.in/" />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/case-studies" element={<CaseStudies />} />
        <Route path="/case-studies/:id" element={<CaseStudyDetail />} />
        <Route path="/samples" element={<ReelsPortfolio />} />
        <Route path="/reels" element={<Navigate to="/samples" replace />} />
        <Route path="/portfolio/reels" element={<Navigate to="/samples" replace />} />
        <Route path="/careers" element={<Careers />} />

        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="/admin" element={<PageTransition><Admin /></PageTransition>} />
        <Route path="/standalone-crm" element={<Navigate to="/admin" replace />} />

        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Fit Ninja workout app — no Navbar/Footer (handled by AppLayout) */}
        <Route path="/app/*" element={<FitNinjaApp />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

// Main Layout Component to handle conditional rendering
const MainLayout: React.FC = () => {
  const location = useLocation();
  nav.back = useNavigationType() === 'POP';
  const [loadWidgets, setLoadWidgets] = useState(false);

  useEffect(() => {
    if (!isNewLook(location.pathname)) return;
    const t = setTimeout(fetchMenu, 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // Defer non-critical chat and support widgets so they do not block initial render or compete with critical resources
    let triggered = false;
    const trigger = () => {
      if (!triggered) {
        triggered = true;
        setLoadWidgets(true);
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener('scroll', trigger);
      window.removeEventListener('pointerdown', trigger);
      window.removeEventListener('touchstart', trigger);
    };

    window.addEventListener('scroll', trigger, { passive: true, once: true });
    window.addEventListener('pointerdown', trigger, { passive: true, once: true });
    window.addEventListener('touchstart', trigger, { passive: true, once: true });

    // Fallback: idle callback or timeout to ensure widgets load even without interaction
    let idleId: any;
    let timerId: any;
    if ('requestIdleCallback' in window) {
      idleId = (window as any).requestIdleCallback(trigger, { timeout: 3500 });
    } else {
      timerId = setTimeout(trigger, 3000);
    }

    return () => {
      cleanup();
      if (idleId && 'cancelIdleCallback' in window) (window as any).cancelIdleCallback(idleId);
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const isEmbed = new URLSearchParams(location.search).get('embed') === 'true';
  const hidePublicChrome = isEmbed ||
                           isNewLook(location.pathname) ||
                           location.pathname.startsWith('/promo') || 
                           location.pathname === '/app' ||
                           location.pathname.startsWith('/app/') || 
                           location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen bg-brand-dark font-sans text-white selection:bg-brand-primary selection:text-brand-dark">
      {!hidePublicChrome && <Navbar />}
      <Suspense fallback={isNewLook(location.pathname) ? <div style={{ minHeight: '100vh', background: '#F1F0EE' }} /> : <LoadingFallback />}>
        <AnimatedRoutes />
      </Suspense>
      {!hidePublicChrome && <Footer />}
      {!hidePublicChrome && loadWidgets && (
        <Suspense fallback={null}>
          <WhatsAppWidget />
        </Suspense>
      )}
      {!hidePublicChrome && loadWidgets && (
        <Suspense fallback={null}>
          <ChatBot />
        </Suspense>
      )}
    </div>
  );
};

// The official address of every page. SEO.tsx writes the same one on the pages that use it.
const CanonicalTag: React.FC = () => {
  const url = officialUrl(useLocation().pathname);
  // The static page brought its own tags along: from now on Helmet writes them
  useEffect(() => { document.head.querySelectorAll('link[rel=canonical]:not([data-rh]), meta[property="og:url"]:not([data-rh])').forEach(x => x.remove()); }, []);
  return (
    <Helmet>
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
    </Helmet>
  );
};

const App: React.FC = () => {
  return (
    <HelmetProvider>
      <Router>
        <SmoothScroll>
          <ScrollToTop />
          <CanonicalTag />
          <MainLayout />
        </SmoothScroll>
      </Router>
    </HelmetProvider>
  );
};

export default App;
