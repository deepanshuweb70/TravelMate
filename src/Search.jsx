import React, { useEffect, useRef, useState } from 'react';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isBefore, isSameDay, isWithinInterval, startOfDay, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Minus, Plus, Search as SearchIcon, Users } from 'lucide-react';
import { destinations } from './data';
import { useTravelStore } from './store';

const parse = (s) => s ? new Date(s + 'T12:00:00') : null;
const iso = (d) => format(d, 'yyyy-MM-dd');
const today = () => startOfDay(new Date());

function Calendar({ start, end, onSelect }) {
  const [month, setMonth] = useState(() => startOfMonth(parse(start) || today()));
  const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) });
  return <div className="calendar">
    <div className="calendar-head">
      <button type="button" className="icon-btn" aria-label="Previous month" disabled={isBefore(startOfMonth(subMonths(month, 1)), startOfMonth(today()))} onClick={() => setMonth(subMonths(month, 1))}><ChevronLeft size={18}/></button>
      <strong>{format(month, 'MMMM yyyy')}</strong>
      <button type="button" className="icon-btn" aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))}><ChevronRight size={18}/></button>
    </div>
    <div className="calendar-grid">
      {['S','M','T','W','T','F','S'].map((d,i) => <span className="weekday" key={i}>{d}</span>)}
      {days.map(d => {
        const a = parse(start), b = parse(end);
        const selected = (a && isSameDay(d,a)) || (b && isSameDay(d,b));
        const between = a && b && isWithinInterval(d, { start: a, end: b });
        return <button type="button" key={iso(d)} aria-label={format(d,'EEEE, MMMM d, yyyy')} aria-pressed={!!selected} disabled={isBefore(d,today()) || d.getMonth() !== month.getMonth()} className={`day ${selected ? 'selected' : ''} ${between ? 'in-range' : ''}`} onClick={() => onSelect(d)}>{format(d,'d')}</button>;
      })}
    </div>
    <p className="popover-hint">{start && !end ? 'Choose your return date' : 'Choose a departure and return date'}</p>
  </div>;
}

export function SearchBar({ onSearch, initial, t }) {
  const stored = useTravelStore(s => s.search);
  const setSearch = useTravelStore(s => s.setSearch);
  const [form, setForm] = useState(initial || stored);
  const [open, setOpen] = useState('');
  const [error, setError] = useState('');
  const root = useRef(null);
  useEffect(() => {
    const close = e => { if (!root.current?.contains(e.target)) setOpen(''); };
    const escape = e => { if (e.key === 'Escape') setOpen(''); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, []);
  const update = (key, value) => { setForm(f => ({ ...f, [key]: value })); setError(''); };
  const selectDate = d => {
    const val = iso(d);
    if (!form.start || form.end || val < form.start) setForm(f => ({ ...f, start: val, end: '' }));
    else { setForm(f => ({ ...f, end: val })); setOpen('guests'); }
  };
  const submit = e => {
    e.preventDefault();
    if (!form.destination.trim()) { setError('Choose a destination to explore.'); setOpen('destination'); return; }
    if ((form.start && !form.end) || (!form.start && form.end) || (form.start && form.start < iso(today()))) { setError('Choose a valid date range.'); setOpen('dates'); return; }
    const clean = { ...form, destination: form.destination.trim() };
    setSearch(clean); setOpen(''); onSearch(clean);
  };
  const matches = destinations.filter(d => `${d.name} ${d.country}`.toLowerCase().includes(form.destination.toLowerCase()));
  return <form className="search-bar" ref={root} onSubmit={submit}>
    <div className="search-field destination-field">
      <MapPin size={21} className="field-icon"/>
      <div className="field-content">
        <label htmlFor="destination-search">{t('Destination')}</label>
        <input id="destination-search" value={form.destination} placeholder={t('Where to?')} autoComplete="off" onFocus={() => setOpen('destination')} onChange={e => { update('destination', e.target.value); setOpen('destination'); }}/>
      </div>
      {open === 'destination' && <div className="popover suggestions">
        <span className="popover-label">{t('Suggested destinations')}</span>
        {matches.length ? matches.map(d => <button type="button" key={d.id} onClick={() => { update('destination', d.name); setOpen('dates'); }}><img src={d.image} width="46" height="39" alt=""/><span><strong>{d.name}</strong><small>{d.country}</small></span></button>) : <p className="popover-hint">No matching destinations.</p>}
        {!form.destination && <button type="button" onClick={() => { update('destination','All destinations'); setOpen(''); }}>{t('Explore all destinations')}</button>}
      </div>}
    </div>
    <div className="search-field date-field">
      <CalendarDays size={21} className="field-icon"/>
      <button type="button" className="field-content field-button" aria-expanded={open === 'dates'} onClick={() => setOpen(open === 'dates' ? '' : 'dates')}>
        <span className="field-label">{t('Dates')}</span><span className={form.start ? '' : 'placeholder'}>{form.start ? `${format(parse(form.start),'MMM d')}${form.end ? ' – ' + format(parse(form.end),'MMM d') : ' – …'}` : t('Add dates')}</span>
      </button>
      {open === 'dates' && <div className="popover"><Calendar start={form.start} end={form.end} onSelect={selectDate}/><button type="button" className="text-btn" onClick={() => { setForm(f => ({...f, start:'', end:''})); setOpen(''); }}>{t('Clear dates')}</button></div>}
    </div>
    <div className="search-field guests-field">
      <Users size={21} className="field-icon"/>
      <button type="button" className="field-content field-button" aria-expanded={open === 'guests'} onClick={() => setOpen(open === 'guests' ? '' : 'guests')}>
        <span className="field-label">{t('Travelers')}</span><span>{form.guests} {form.guests === 1 ? 'guest' : 'guests'}</span>
      </button>
      {open === 'guests' && <div className="popover guests-popover"><strong>Travelers</strong><div className="counter">
        <button type="button" className="icon-btn" aria-label="Remove traveler" disabled={form.guests <= 1} onClick={() => update('guests',form.guests-1)}><Minus size={16}/></button>
        <span>{form.guests}</span>
        <button type="button" className="icon-btn" aria-label="Add traveler" disabled={form.guests >= 12} onClick={() => update('guests',form.guests+1)}><Plus size={16}/></button>
      </div><button type="button" className="text-btn" onClick={() => setOpen('')}>{t('Done')}</button></div>}
    </div>
    <button className="primary search-submit" type="submit"><SearchIcon size={19}/>{t('Search trips')}</button>
    {error && <div className="search-error" role="alert">{error}</div>}
  </form>;
}
