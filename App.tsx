
import React, { useEffect, useRef, useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType, Navigate } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './components/PageTransition';
import SmoothScroll from './components/SmoothScroll';
import { nav } from './components/site/site';
import { SERVICE_PAGES } from './components/site/settings';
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
const { Page: ServiceDetail } = service, { Page: CaseStudyDetail } = study, { Page: BlogPost } = post, { Page: About } = about, { Page: Contact } = contact, { Page: CaseStudies } = results, { Page: ReelsPortfolio } = samples, { Page: Blog } = blog;
const FIRST: Record<string, { get: () => Promise<unknown> }> = { '/about': about, '/contact': contact, '/case-studies': results, '/samples': samples, '/blog': blog };
export const ready = (path: string): Promise<unknown> => (/^\/services\/./.test(path) ? service : /^\/case-studies\/./.test(path) ? study : /^\/blog\/./.test(path) ? post : FIRST[path.replace(/\/+$/, '')])?.get().catch(() => {}) ?? Promise.resolve();

// Lazy Load Pages for Performance Optimization
const GrowthSystems = lazy(() => import('./pages/GrowthSystems'));
const Careers = lazy(() => import('./pages/Careers'));

const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Terms = lazy(() => import('./pages/Terms'));
const NotFound = lazy(() => import('./pages/NotFound'));

const LeadAutomation = lazy(() => import('./pages/promo/LeadAutomation'));
const AIProducts = lazy(() => import('./pages/AIProducts'));
const AIProductLanding = lazy(() => import('./pages/AIProductLanding'));
const Tools = lazy(() => import('./pages/Tools'));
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

// Pages in the new look: they bring their own top bar and footer (components/site/Parts.tsx) and keep their own
// place on the page (components/site/SitePage.tsx). When a page gets the new look, add its address here.
const NEW_LOOK = ['/', '/services', '/contact', '/case-studies', '/samples', '/about', '/blog'];
const isNewLook = (path: string | null) => {
  if (path === null) return false;
  const p = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return NEW_LOOK.includes(p) || SERVICE_PAGES.includes(p.replace('/services/', '')) || /^\/(blog|case-studies)\/./.test(p);
};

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

    // SPA Analytics Tracking (GA4 + Meta Pixel)
    if (typeof window !== 'undefined') {
      const fullPath = pathname + search;
      if ((window as any).gtag) {
        (window as any).gtag('event', 'page_view', {
          page_path: fullPath,
          page_location: window.location.href,
          page_title: document.title
        });
      }
      if ((window as any).fbq) {
        (window as any).fbq('track', 'PageView');
      }
    }
  }, [pathname, hash, search]);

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
        <Route path="/growth-systems" element={<PageTransition><GrowthSystems /></PageTransition>} />
        <Route path="/promo/ai-lead-handling" element={<PageTransition><LeadAutomation /></PageTransition>} />
        <Route path="/ai-products" element={<PageTransition><AIProducts /></PageTransition>} />
        <Route path="/ai-products/:id" element={<PageTransition><AIProductLanding /></PageTransition>} />
        <Route path="/tools" element={<PageTransition><Tools /></PageTransition>} />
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
        <Route path="/careers" element={<PageTransition><Careers /></PageTransition>} />

        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="/admin" element={<PageTransition><Admin /></PageTransition>} />
        <Route path="/standalone-crm" element={<Navigate to="/admin" replace />} />

        <Route path="/privacy" element={<PageTransition><PrivacyPolicy /></PageTransition>} />
        <Route path="/terms" element={<PageTransition><Terms /></PageTransition>} />

        {/* Fit Ninja workout app — no Navbar/Footer (handled by AppLayout) */}
        <Route path="/app/*" element={<FitNinjaApp />} />

        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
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
      <Suspense fallback={<LoadingFallback />}>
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

// Global self-referencing clean canonical tag manager (kills UTM / tracking parameter duplicate indexing sitewide)
const CanonicalTag: React.FC = () => {
  const location = useLocation();
  const origin = typeof window !== 'undefined' && window.location.origin
    ? window.location.origin
    : 'https://socialninjas.in';
  const cleanPath = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, '') : location.pathname;
  const canonicalUrl = `${origin}${cleanPath}`;

  return (
    <Helmet>
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:url" content={canonicalUrl} />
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
