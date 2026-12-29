import { Component, Suspense, lazy, useEffect, useRef } from 'react';
import { Route, Switch, useLocation } from 'wouter';
import { MotionConfig } from 'motion/react';
import './styles/pages.css';
const Home = lazy(() => import('./pages/Home.jsx')), GalleryPage = lazy(() => import('./pages/Gallery.jsx')), from = (load, name) => lazy(() => load().then(m => ({ default: m[name] }))), fest = () => import('./pages/Fest.jsx');
const TeamPage = lazy(() => import('./pages/Team.jsx')), ShirtPage = lazy(() => import('./pages/Shirt.jsx'));
const EventPage = from(fest, 'EventPage'), About = from(fest, 'About'), Contact = from(fest, 'Contact'), Policy = from(fest, 'Policy'), NotFound = from(fest, 'NotFound');
const Schedule = lazy(() => import('./components/schedule/SchedulePage.jsx'));
class Catch extends Component { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? <div className="empty crash"><h1>This page could not open</h1><button className="btn" onClick={() => location.reload()}>Reload</button></div> : this.props.children; } }
function Pages() {
  const [path] = useLocation(), first = useRef(true); useEffect(() => { if (first.current) { first.current = false; return; } if (!location.hash) scrollTo(0, 0); if (path !== '/') setTimeout(() => document.getElementById('content')?.focus({ preventScroll: true }), 60); }, [path]);
  return <Suspense fallback={<p className="empty" role="status">Loading…</p>}><Switch><Route path="/" component={Home} /><Route path="/team" component={TeamPage} /><Route path="/event/:slug" component={EventPage} /><Route path="/tshirt" component={ShirtPage} /><Route path="/gallery" component={GalleryPage} /><Route path="/schedule" component={Schedule} /><Route path="/about" component={About} /><Route path="/contact" component={Contact} /><Route path="/terms"><Policy kind="terms" /></Route><Route path="/refunds"><Policy kind="refunds" /></Route><Route component={NotFound} /></Switch></Suspense>;
}
export default function App() { return <Catch><MotionConfig reducedMotion="user"><Pages /></MotionConfig></Catch>; }
