import { ArrowUpRight, MapPin } from 'lucide-react';
import { useState } from 'react';

type LocationKey = 'college' | 'home';

interface LocationMeta {
  key: LocationKey;
  tabLabel: string;
  role: string;
  title: string;
  coords: string;
  posterSrc: string;
  mapsUrl: string;
  alt: string;
}

const LOCATIONS: LocationMeta[] = [
  {
    key: 'college',
    tabLabel: 'IIIT Bhagalpur',
    role: 'Current',
    title: 'IIIT Bhagalpur, Bihar',
    coords: '25.2425° N · 87.0189° E',
    posterSrc: '/assets/bhagalpur-map-poster.svg',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Indian+Institute+of+Information+Technology+Bhagalpur+Bihar+India',
    alt: 'Minimalist archival street map around IIIT Bhagalpur, Bihar, India',
  },
  {
    key: 'home',
    tabLabel: 'Birbhum, WB',
    role: 'Home',
    title: 'Birbhum, West Bengal',
    coords: '23.8400° N · 87.6186° E',
    posterSrc: '/assets/birbhum-map-poster.svg',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Birbhum+West+Bengal+India',
    alt: 'Minimalist archival street map of Birbhum, West Bengal, India',
  },
];

export function LocationMapCard() {
  const [selected, setSelected] = useState<LocationKey>('college');
  const loc = LOCATIONS.find((l) => l.key === selected) ?? LOCATIONS[0];

  return (
    <div className="folio-map-card">
      <div className="folio-map-tabs" role="tablist" aria-label="Select location">
        {LOCATIONS.map((item) => {
          const active = item.key === selected;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`folio-map-tab ${active ? 'is-active' : ''}`}
              onClick={() => setSelected(item.key)}
            >
              <span>{item.tabLabel}</span>
              <small>{item.role}</small>
            </button>
          );
        })}
      </div>

      <a
        href={loc.mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="folio-map-link"
        aria-label={`Open ${loc.title} in Google Maps`}
      >
        <div className="folio-map-canvas" aria-hidden="true">
          <img
            key={loc.key}
            src={loc.posterSrc}
            alt={loc.alt}
            className="folio-map-svg"
            loading="lazy"
            decoding="async"
          />
          <span
            className={`folio-map-beacon ${loc.key === 'home' ? 'is-home' : ''}`}
          />
        </div>

        <div className="folio-map-footer">
          <div className="folio-map-info">
            <MapPin
              size={15}
              color={loc.key === 'home' ? 'var(--forest)' : 'var(--accent)'}
              aria-hidden="true"
            />
            <div>
              <strong>{loc.title}</strong>
              <span className="folio-map-coords mono-data">{loc.coords}</span>
            </div>
          </div>
          <span className="folio-map-open">
            <span>Google Maps</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </span>
        </div>
      </a>
    </div>
  );
}
