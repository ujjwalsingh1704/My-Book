import { useEffect, useMemo, useState } from 'react';

const owner = 'ujjwalsingh1704';
const repo = 'Portfolio';
const marker = '<!-- portfolio-event -->';
const api = `https://api.github.com/repos/${owner}/${repo}/issues`;

const featuredEvents = [{
  number: 'paytm-mumbai',
  name: 'Paytm Mumbai Ideathon Finalist',
  caption: 'A look back at my experience as a finalist at the Paytm Ideathon in Mumbai.',
  photos: [
    { src: '/events/paytm-audience.jpg', alt: 'Audience during a session at the ideathon' },
    { src: '/events/paytm-venue.jpg', alt: 'Paytm office entrance' },
    { src: '/events/paytm-portrait.jpg', alt: 'Photo from the event wearing an attendee badge' },
  ],
}, {
  number: 'enigma-nmit',
  name: 'Enigma Automation Finalist Pitch',
  caption: 'Presenting the Enigma Automation finalist pitch at NMIT, Bengaluru.',
  photos: [
    { src: '/events/enigma-pitch-1.png', alt: 'Finalist pitch on stage at NMIT' },
    { src: '/events/enigma-pitch-2.png', alt: 'Presenting the pitch at NMIT' },
  ],
}, {
  number: 'scaler-buildverse',
  name: 'Scaler BuildVerse Hackathon',
  caption: 'Highlights from the Scaler BuildVerse Hackathon, including our team, the event venue and a look at our HealthAI project.',
  photos: [
    { src: '/events/buildverse-team.png', alt: 'Team photo at Scaler BuildVerse' },
    { src: '/events/buildverse-badge.png', alt: 'Ujjwal Singh’s BuildVerse attendee badge' },
    { src: '/events/buildverse-venue.png', alt: 'Participants working at the hackathon venue' },
    { src: '/events/buildverse-healthai.png', alt: 'HealthAI project interface' },
  ],
}, {
  number: 'ace-nmims',
  name: 'ACE Hackathon — NMIMS Mumbai',
  caption: 'Highlights from ACE 2.0 at NMIMS Mumbai, held on 12–13 September 2025.',
  photos: [
    { src: '/events/ace-laptop.png', alt: 'Laptop at the ACE Hackathon venue' },
    { src: '/events/ace-participants.png', alt: 'Participants working during the hackathon' },
    { src: '/events/ace-venue.png', alt: 'Crowd at the event venue' },
    { src: '/events/ace-certificate.png', alt: 'ACE 2.0 certificate of participation for Ujjwal Singh' },
  ],
}];

function photoFrom(body) {
  const markdown = body.match(/!\[[^\]]*\]\((https:\/\/[^\s)]+)[^)]*\)/i);
  const html = body.match(/<img\b[^>]*\bsrc=["'](https:\/\/[^"']+)["']/i);
  const candidate = markdown?.[1] || html?.[1];
  if (!candidate) return '';
  try {
    const url = new URL(candidate);
    return url.hostname === 'github.com' || url.hostname.endsWith('.githubusercontent.com') ? url.href : '';
  } catch { return ''; }
}

function eventFrom(issue) {
  const body = issue.body || '';
  const caption = (body.match(/##\s*Caption\s*\n([\s\S]*?)(?=\n##\s|$)/i)?.[1] || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<img\b[^>]*>/gi, '').trim();
  return { number: issue.number, name: issue.title.replace(/^\[Event\]\s*/i, ''), caption, photo: photoFrom(body), date: issue.created_at };
}

function isEvent(issue) {
  return !issue.pull_request && issue.user?.login?.toLowerCase() === owner &&
    /^\[Event\]\s*\S/i.test(issue.title || '') && (issue.body || '').includes(marker);
}

function PublishEvent() {
  const [name, setName] = useState('');
  const [caption, setCaption] = useState('');
  const [open, setOpen] = useState(false);
  const url = useMemo(() => {
    const params = new URLSearchParams({
      title: `[Event] ${name.trim()}`,
      body: `${marker}\n\n## Caption\n${caption.trim()}\n\n## Photo\nDrag and drop your event photo here, then remove this line.`,
    });
    return `https://github.com/${owner}/${repo}/issues/new?${params}`;
  }, [name, caption]);
  return <div className="event-publish">
    <button className="pill light" type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close form' : 'Add an event +'}</button>
    {open && <form onSubmit={e => { e.preventDefault(); window.open(url, '_blank', 'noopener,noreferrer'); }}>
      <label>Event name<input value={name} onChange={e => setName(e.target.value)} required maxLength={100} placeholder="Hackathon or meetup name" /></label>
      <label>Caption<textarea value={caption} onChange={e => setCaption(e.target.value)} required maxLength={1500} rows={4} placeholder="What happened at the event?" /></label>
      <p>Continue to GitHub while signed in as the portfolio owner. Drag your photo into the Photo section and submit the issue to publish it.</p>
      <button className="pill light" type="submit">Continue to GitHub ↗</button>
    </form>}
  </div>;
}

export default function Events({ route }) {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const number = route.match(/^#event\/([a-z0-9-]+)$/)?.[1];
  const featured = featuredEvents.find(event => String(event.number) === number);
  useEffect(() => {
    if (featured || (number && !/^\d+$/.test(number))) {
      setEvents([]);
      setStatus('ready');
      return;
    }
    const controller = new AbortController();
    async function load() {
      setStatus('loading');
      try {
        const endpoint = number ? `${api}/${number}` : `${api}?state=all&creator=${owner}&per_page=100`;
        const response = await fetch(endpoint, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } });
        if (!response.ok) throw new Error('Unable to load events');
        const data = await response.json();
        const issues = Array.isArray(data) ? data : [data];
        setEvents(issues.filter(isEvent).map(eventFrom));
        setStatus('ready');
      } catch (error) {
        if (error.name !== 'AbortError') setStatus('error');
      }
    }
    load();
    return () => controller.abort();
  }, [number, featured, retry]);
  const detail = featured || (number ? events.find(e => String(e.number) === number) : null);
  return <section className="events-page content-section">
    {number ? <><a className="pill" href="#events">← All events</a>
      {status === 'ready' && detail && <article className="event-detail">
        <span className="eyebrow">Event</span><h1>{detail.name}</h1>
        <p>{detail.caption}</p>
        {detail.photos ? <div className="event-photo-gallery">{detail.photos.map(photo =>
          <a href={photo.src} key={photo.src} target="_blank" rel="noreferrer">
            <img src={photo.src} alt={photo.alt} loading="lazy" />
          </a>
        )}</div> : detail.photo && <img src={detail.photo} alt={`${detail.name} event`} />}
      </article>}
      {status === 'ready' && !detail && <p>Event not found.</p>}
    </> : <><span className="eyebrow">Portfolio journal</span><h1>Events</h1>
      <p>Hackathons, meetups and moments along the way.</p><PublishEvent />
      <div className="event-grid">{[...featuredEvents, ...events].map(event => <a className="event-card" key={event.number} href={`#event/${event.number}`}>
        {event.photos?.[0] || event.photo ? <img src={event.photos?.[0]?.src || event.photo} alt="" /> : <div className="event-placeholder">US</div>}
        <div><h2>{event.name}</h2><p>{event.caption}</p><span>View event{event.photos ? ` · ${event.photos.length} photos` : ''} ↗</span></div>
      </a>)}</div>
    </>}
    {status === 'loading' && <p role="status">Loading events…</p>}
    {status === 'error' && <p role="status">Couldn’t load events. <button className="pill" onClick={() => setRetry(retry + 1)}>Try again</button></p>}
  </section>;
}
