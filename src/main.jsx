import React, { createContext, useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { format, addDays } from 'date-fns';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronRight, Compass, Globe2, Heart, Hotel, LayoutGrid, Map as MapIcon, MapPin, Moon, Plane, SlidersHorizontal, Sparkles, Star, Sun, Ticket, Trash2, Wallet } from 'lucide-react';
import { SearchBar } from './Search';
import { destinations, money } from './data';
import { useTravelStore } from './store';
import { hindi } from './i18n';
import './style.css';

const DestinationMap = React.lazy(() => import('./Map'));
const Translation = createContext(s => s);
const useT = () => useContext(Translation);

function Header() {
  const t = useT();
  const { dark, setDark, language, setLanguage } = useTravelStore();
  return <header className="site-header">
    <div className="header-inner">
      <Link to="/" className="brand" aria-label="TravelMate home"><span className="brand-mark"><Compass size={25} strokeWidth={2.2}/></span>Travel<span>Mate</span></Link>
      <nav aria-label="Main navigation" className="main-nav">
        <NavLink to="/" end>{t('Discover')}</NavLink>
        <NavLink to="/explore">{t('Destinations')}</NavLink>
        <NavLink to="/trips">{t('My trips')}</NavLink>
      </nav>
      <div className="header-actions">
        <button className="language-btn" aria-label={language === 'en' ? 'EN: Switch to Hindi' : 'हिं: Switch to English'} onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}><Globe2 size={17}/>{language === 'en' ? 'EN' : 'हिं'}</button>
        <button className="icon-btn theme-btn" aria-label={dark ? 'Enable light mode' : 'Enable dark mode'} onClick={() => setDark(!dark)}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
        <Link to="/trips" className="header-trip"><Ticket size={17}/>{t('My trips')}</Link>
      </div>
    </div>
  </header>;
}

function Card({ d, index = 0 }) {
  const t = useT();
  const saved = useTravelStore(s => s.saved.includes(d.id));
  const toggle = useTravelStore(s => s.toggleSaved);
  const reduced = useReducedMotion();
  return <motion.article className="destination-card" initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, delay: Math.min(index, 5) * .045 }}>
    <div className="card-image">
      <Link to={'/destination/' + d.id} aria-label={'View ' + d.name}><img src={d.image} width={d.imageWidth} height={d.imageHeight} alt={d.name + ', ' + d.country} loading="lazy"/></Link>
      <span className="type-badge">{d.type}</span>
      <button className={'heart-btn ' + (saved ? 'is-saved' : '')} aria-label={(saved ? 'Remove saved ' : 'Save ') + d.name} aria-pressed={saved} onClick={() => toggle(d.id)}><Heart size={19} fill={saved ? 'currentColor' : 'none'}/></button>
    </div>
    <div className="card-body">
      <div className="card-title"><Link to={'/destination/' + d.id}>{d.name}</Link><span className="rating"><Star size={15} fill="currentColor"/>{d.rating}</span></div>
      <div className="location"><MapPin size={15}/>{d.country}</div>
      <div className="card-bottom"><span><strong>{money(d.price)}</strong> <small>{t('per person')}</small></span><Link className="round-link" to={'/destination/' + d.id} aria-label={'View ' + d.name + ' itinerary'}><ArrowRight size={18}/></Link></div>
    </div>
  </motion.article>;
}

function Home() {
  const t = useT();
  const navigate = useNavigate();
  const search = f => navigate('/explore?destination=' + encodeURIComponent(f.destination));
  return <main>
    <section className="hero">
      <div className="hero-photo" aria-hidden="true">
        <picture>
          <source media="(max-width: 680px)" srcSet="/images/hero-coast-mobile.webp"/>
          <img src="/images/hero-coast-1440.webp" srcSet="/images/hero-coast-800.webp 800w, /images/hero-coast-1440.webp 1440w, /images/hero-coast-2000.webp 2000w" sizes="100vw" width="1440" height="533" alt="" fetchPriority="high"/>
        </picture>
      </div>
      <div className="hero-content page-width">
        <div className="eyebrow hero-eyebrow"><span className="eyebrow-line"/>{t('Curated travel experiences')}</div>
        <h1>{t('Your next escape,')}<br/><em>{t('beautifully planned.')}</em></h1>
        <p>{t('Discover inspiring destinations and plan every detail of your next getaway.')}</p>
      </div>
      <div className="hero-caption"><MapPin size={15}/><span>Cinque Terre, Italy</span></div>
      <div className="search-wrap page-width"><SearchBar onSearch={search} t={t}/></div>
    </section>
    <section className="home-destinations page-width">
      <div className="section-heading">
        <div><div className="eyebrow section-eyebrow"><span className="eyebrow-line"/>{t('Explore the world')}</div>
          <h2>{t('Trending destinations')}</h2><p>{t('Handpicked places for your next unforgettable trip.')}</p></div>
        <Link to="/explore" className="outline-btn">{t('View all destinations')}<ArrowRight size={17}/></Link>
      </div>
      <div className="card-grid">{destinations.slice(0,4).map((d,i) => <Card d={d} index={i} key={d.id}/>)}</div>
    </section>
  </main>;
}

function Explore() {
  const t = useT();
  const location = useLocation();
  const navigate = useNavigate();
  const stored = useTravelStore(s => s.search);
  const query = new URLSearchParams(location.search).get('destination') || '';
  const [type, setType] = useState('All');
  const [sort, setSort] = useState('recommended');
  const [view, setView] = useState('grid');
  const [selected, setSelected] = useState(null);
  const items = React.useMemo(() => {
    const q = query.toLowerCase();
    const list = destinations.filter(d => (!q || q === 'all destinations' || (d.name + ' ' + d.country).toLowerCase().includes(q)) && (type === 'All' || d.type === type));
    if (sort === 'price') list.sort((a,b) => a.price-b.price);
    if (sort === 'rating') list.sort((a,b) => b.rating-a.rating);
    return list;
  }, [query,type,sort]);
  return <main className="page-width inner-page">
    <div className="eyebrow section-eyebrow"><span className="eyebrow-line"/>{t('Travel collection')}</div>
    <h1 className="page-title">{t('Explore destinations')}</h1>
    <p className="page-intro">{t('Find a place that feels like your next adventure.')}</p>
    <div className="explore-search"><SearchBar key={query} initial={{...stored, destination: query}} t={t} onSearch={f => { setType('All'); setSelected(null); navigate('/explore?destination=' + encodeURIComponent(f.destination)); }}/></div>
    <div className="filter-bar">
      <div className="filter-chips" aria-label="Filter by category">{['All','Nature','Beach','Culture'].map(x => <button key={x} className={type === x ? 'chip active' : 'chip'} aria-pressed={type === x} onClick={() => { setType(x); setSelected(null); }}>{t(x)}</button>)}</div>
      <div className="filter-actions">
        <label className="sort-label"><SlidersHorizontal size={16}/><select aria-label="Sort destinations" value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">{t('Recommended')}</option><option value="price">{t('Price: low to high')}</option><option value="rating">{t('Highest rated')}</option></select></label>
        <button className="outline-btn" onClick={() => { setView(view === 'grid' ? 'map' : 'grid'); setSelected(null); }}>{view === 'grid' ? <MapIcon size={17}/> : <LayoutGrid size={17}/>} {t(view === 'grid' ? 'Map view' : 'Grid view')}</button>
      </div>
    </div>
    <p className="result-count" aria-live="polite">{items.length} destination{items.length !== 1 && 's'} found</p>
    {!items.length ? <div className="empty-state"><MapPin/><h2>No destinations found</h2><p>Try another destination or category.</p><button className="outline-btn" onClick={() => { setType('All'); navigate('/explore'); }}>Clear filters</button></div> :
      view === 'grid' ? <div className="card-grid">{items.map((d,i) => <Card d={d} index={i} key={d.id}/>)}</div> :
      <div className="map-layout"><React.Suspense fallback={<div className="empty-state">Loading map…</div>}><DestinationMap items={items} selected={selected} onSelect={setSelected}/></React.Suspense>
        <div className="map-list">{items.map(d => <div className={'map-item ' + (selected?.id === d.id ? 'active' : '')} key={d.id}><button onClick={() => setSelected(d)}><img src={d.image} width="46" height="39" alt=""/><span><strong>{d.name}</strong><small>{d.country}</small></span></button><Link to={'/destination/' + d.id} aria-label={'View ' + d.name}><ChevronRight size={18}/></Link></div>)}</div>
      </div>}
  </main>;
}

function Detail() {
  const { id } = useParams();
  const d = destinations.find(x => x.id === id);
  const t = useT();
  const [tab, setTab] = useState('Overview');
  const saved = useTravelStore(s => s.saved.includes(id));
  const toggle = useTravelStore(s => s.toggleSaved);
  const draft = useTravelStore(s => s.draft);
  const navigate = useNavigate();
  if (!d) return <NotFound/>;
  return <main className="page-width inner-page">
    <Link className="back-link" to="/explore"><ArrowLeft size={16}/>All destinations</Link>
    <div className="detail-cover" style={{backgroundImage: `linear-gradient(0deg, rgba(12,25,29,.72), transparent 65%), url("${d.image}")`}}>
      <div><div className="detail-location"><MapPin size={17}/>{d.country}</div><h1>{d.name}</h1></div>
      <button className={'heart-btn ' + (saved ? 'is-saved' : '')} aria-label={(saved ? 'Remove saved ' : 'Save ') + d.name} aria-pressed={saved} onClick={() => toggle(id)}><Heart size={20} fill={saved ? 'currentColor' : 'none'}/></button>
    </div>
    <div className="detail-layout"><div>
      <div className="tabs" role="tablist">{['Overview','Itinerary'].map(x => <button role="tab" aria-selected={tab === x} className={tab === x ? 'active' : ''} key={x} onClick={() => setTab(x)}>{t(x)}</button>)}</div>
      <motion.div key={tab} initial={{opacity:0}} animate={{opacity:1}} role="tabpanel" className="tab-content">
        {tab === 'Overview' ? <><h2>{t('About this escape')}</h2><p>{d.description}</p><h3>{t('Trip highlights')}</h3><div className="highlight-list">{d.highlights.map(h => <span key={h}><Sparkles size={15}/>{h}</span>)}</div></> :
          <><h2>{t('Your itinerary')}</h2>{Array.from({length:d.days},(_,i) => <div className="itinerary-day" key={i}><span>Day {i+1}</span><div><strong>{i === 0 ? 'Arrival and check in' : i === d.days-1 ? 'Departure' : d.highlights[(i-1)%d.highlights.length]}</strong><p>{i === 0 ? 'Settle in and explore the neighborhood.' : i === d.days-1 ? 'Enjoy a final breakfast before your return.' : 'Explore at your own pace with a local guide.'}</p></div></div>)}</>}
      </motion.div>
    </div><aside className="booking-card"><span className="muted">{t('Starting from')}</span><div className="big-price">{money(d.price)} <small>{t('per person')}</small></div>
      <div className="detail-meta"><span><CalendarDays size={17}/>{d.days} days</span><span><Star size={17}/>{d.rating} ({d.reviews} reviews)</span></div>
      <button className="primary" onClick={() => navigate('/book/' + id)}>{draft?.destinationId === id ? t('Resume booking') : t('Book this trip')}<ArrowRight size={17}/></button>
      <p className="muted">Demo booking · No real payment</p>
    </aside></div>
  </main>;
}

function Booking() {
  const { id } = useParams();
  const d = destinations.find(x => x.id === id);
  return d ? <BookingWizard key={id} d={d}/> : <NotFound/>;
}

function BookingWizard({ d }) {
  const t = useT();
  const navigate = useNavigate();
  const { search, draft, setDraft, addBooking } = useTravelStore();
  const [form, setForm] = useState(() => draft?.destinationId === d.id ? draft : {
    destinationId: d.id, step: 0, flight: 'Standard', hotel: 'Boutique',
    start: search.start || format(addDays(new Date(), 14), 'yyyy-MM-dd'),
    guests: search.guests || 2, payment: 'Demo card',
  });
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!done) setDraft(form); }, [form, done, setDraft]);
  const update = (key, value) => { setForm(f => ({...f, [key]: value})); setError(''); };
  const price = (d.price + (form.flight === 'Comfort' ? 180 : 0) + (form.hotel === 'Premium' ? 240 : 0)) * form.guests;
  const next = () => {
    if (form.step === 0 && (!form.start || form.start < format(new Date(),'yyyy-MM-dd'))) { setError('Choose a departure date today or later.'); return; }
    if (form.step < 2) update('step', form.step + 1);
    else {
      if (form.start < format(new Date(),'yyyy-MM-dd')) { setError('Your departure date has passed. Go back and choose a new date.'); return; }
      const booking = {...form, total: price, id: 'TM-' + Date.now().toString(36).toUpperCase(), created: new Date().toISOString()};
      setDone(true); addBooking(booking); navigate('/trips?confirmed=' + booking.id);
    }
  };
  return <main className="page-width inner-page">
    <Link className="back-link" to={'/destination/' + d.id}><ArrowLeft size={16}/>Back to destination</Link>
    <div className="eyebrow section-eyebrow"><span className="eyebrow-line"/>{t('Booking checkout')}</div>
    <h1 className="page-title">Plan your trip to {d.name}</h1>
    <p className="page-intro">Choose your preferences and complete your demo reservation.</p>
    <div className="wizard-layout">
      <section className="panel wizard">
        <ol className="steps">{['Flight','Hotel','Payment'].map((s,i) => <li key={s} className={i <= form.step ? 'active' : ''}><span>{i < form.step ? <Check size={16}/> : i+1}</span>{t(s)}</li>)}</ol>
        <div className="wizard-content">
          {form.step === 0 && <><h2><Plane/>{t('Choose your flight')}</h2><p>Set your departure date and travel preferences.</p>
            <div className="form-row"><label>{t('Departure date')}<input type="date" min={format(new Date(),'yyyy-MM-dd')} value={form.start} onChange={e => update('start',e.target.value)}/></label>
              <label>{t('Travelers')}<select value={form.guests} onChange={e => update('guests',Number(e.target.value))}>{Array.from({length:12},(_,i) => <option key={i} value={i+1}>{i+1}</option>)}</select></label></div>
            {['Standard','Comfort'].map((x,i) => <label className="option" key={x}><input type="radio" name="flight" checked={form.flight === x} onChange={() => update('flight',x)}/><span><strong>{t(x + ' flight')}</strong><small>{i ? 'Extra legroom and priority boarding' : 'Included in base package'}</small></span><b>{i ? '+$180' : 'Included'}</b></label>)}</>}
          {form.step === 1 && <><h2><Hotel/>{t('Choose your stay')}</h2><p>Select a hotel experience for your trip.</p>
            {['Boutique','Premium'].map((x,i) => <label className="option" key={x}><input type="radio" name="hotel" checked={form.hotel === x} onChange={() => update('hotel',x)}/><span><strong>{t(x + ' hotel')}</strong><small>{i ? 'Upgrade to a larger room and breakfast' : 'A comfortable local stay'}</small></span><b>{i ? '+$240' : 'Included'}</b></label>)}</>}
          {form.step === 2 && <><h2><Wallet/>{t('Review and confirm')}</h2><p>This is a simulation. No payment will be collected.</p>
            <label className="option"><input type="radio" checked readOnly name="payment"/><span><strong>{t('Demo card')}</strong><small>Simulated payment method</small></span></label>
            <div className="review-lines"><span>Flight <b>{form.flight}</b></span><span>Hotel <b>{form.hotel}</b></span><span>Departure <b>{form.start}</b></span><span>Travelers <b>{form.guests}</b></span></div></>}
          {error && <p className="error" role="alert">{error}</p>}
        </div>
        <div className="wizard-actions"><button className="outline-btn" disabled={form.step === 0} onClick={() => update('step',form.step-1)}><ArrowLeft size={17}/>{t('Back')}</button>
          <button className="primary" onClick={next}>{t(form.step === 2 ? 'Confirm demo booking' : 'Continue')}<ArrowRight size={17}/></button></div>
      </section>
      <aside className="booking-card"><img className="summary-image" src={d.image} width={d.imageWidth} height={d.imageHeight} alt=""/><h2>{d.name}</h2><p className="muted">{d.country} · {d.days} days</p>
        <div className="review-lines"><span>Base package <b>{money(d.price * form.guests)}</b></span>{form.flight === 'Comfort' && <span>Flight upgrade <b>{money(180 * form.guests)}</b></span>}{form.hotel === 'Premium' && <span>Hotel upgrade <b>{money(240 * form.guests)}</b></span>}</div>
        <div className="total">{t('Total')} <strong>{money(price)}</strong></div><p className="muted">For {form.guests} travelers</p></aside>
    </div>
  </main>;
}

function Trips() {
  const t = useT();
  const { saved, bookings, cancelBooking } = useTravelStore();
  const confirmed = new URLSearchParams(useLocation().search).get('confirmed');
  const [tab, setTab] = useState('Bookings');
  const [cancel, setCancel] = useState(null);
  const savedPlaces = destinations.filter(d => saved.includes(d.id));
  return <main className="page-width inner-page">
    <div className="eyebrow section-eyebrow"><span className="eyebrow-line"/>Travel workspace</div>
    <h1 className="page-title">{t('Your travel dashboard')}</h1><p className="page-intro">Your reservations and favorite places, all in one place.</p>
    {confirmed && bookings.some(b => b.id === confirmed) && <div className="success-banner" role="status"><CheckCircle2/>Demo booking confirmed. Reference {confirmed}</div>}
    <div className="tabs dashboard-tabs" role="tablist">{['Bookings','Saved places'].map(x => <button role="tab" aria-selected={tab === x} className={tab === x ? 'active' : ''} key={x} onClick={() => setTab(x)}>{t(x)} ({x === 'Bookings' ? bookings.length : saved.length})</button>)}</div>
    {tab === 'Bookings' ? bookings.length ? <div className="booking-list">{bookings.map(b => {
      const d = destinations.find(x => x.id === b.destinationId);
      if (!d) return null;
      return <article className="panel booking-row" key={b.id}><img src={d.image} width={d.imageWidth} height={d.imageHeight} alt="" loading="lazy"/><div><span className="status-badge">Confirmed</span><h2>{d.name}</h2><p>{b.start} · {b.guests} travelers · {b.id}</p><strong>{money(b.total)}</strong></div>
        <div className="cancel-area">{cancel === b.id ? <><button className="text-btn" onClick={() => { cancelBooking(b.id); setCancel(null); }}>Confirm cancellation</button><button className="outline-btn" onClick={() => setCancel(null)}>Keep trip</button></> :
          <button className="outline-btn" onClick={() => setCancel(b.id)}><Trash2 size={16}/>Cancel</button>}</div></article>;
    })}</div> : <div className="empty-state"><Ticket/><h2>No bookings yet</h2><p>Explore destinations and book your first demo trip.</p><Link className="primary" to="/explore">Explore destinations <ArrowRight size={17}/></Link></div> :
      savedPlaces.length ? <div className="card-grid">{savedPlaces.map((d,i) => <Card d={d} index={i} key={d.id}/>)}</div> :
      <div className="empty-state"><Heart/><h2>No saved places yet</h2><p>{t('Save places you love to find them here.')}</p><Link className="primary" to="/explore">Explore destinations <ArrowRight size={17}/></Link></div>}
  </main>;
}

function NotFound() {
  return <main className="page-width inner-page"><div className="empty-state"><Compass/><h1>Page not found</h1><Link className="primary" to="/">Back to discovery</Link></div></main>;
}

function AppRoutes() {
  const location = useLocation();
  const reduced = useReducedMotion();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  return <AnimatePresence mode="wait" initial={false}>
    <motion.div key={location.pathname} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
      <Routes location={location}>
        <Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/>
        <Route path="/destination/:id" element={<Detail/>}/><Route path="/book/:id" element={<Booking/>}/>
        <Route path="/trips" element={<Trips/>}/><Route path="*" element={<NotFound/>}/>
      </Routes>
    </motion.div>
  </AnimatePresence>;
}

function App() {
  const { dark, language } = useTravelStore();
  const t = s => language === 'hi' ? hindi[s] || s : s;
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return <Translation.Provider value={t}><div className={'app ' + (dark ? 'dark' : '')}>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Header/><div id="main-content" tabIndex={-1}><AppRoutes/></div>
    <footer className="site-footer"><div className="page-width"><span>TravelMate</span><small>Thoughtfully planned journeys · Demo experience</small><Link to="/explore">Explore destinations <ArrowRight size={15}/></Link></div></footer>
  </div></Translation.Provider>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
