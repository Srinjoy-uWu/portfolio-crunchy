import { ArrowLeft, Box, FileText, MapPin } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import type { StreetHotspot } from '../content/districts';
import { projects } from '../content/projects';
import type { TimeOfDay } from '../content/profile';
import { TimeOfDayToggle } from './TimeOfDayToggle';

const Showcase3DModal = lazy(() => import('./Showcase3DModal'));

interface BuildingInteriorProps {
  landmark: StreetHotspot;
  timeOfDay: TimeOfDay;
  onTimeChange: (next: TimeOfDay) => void;
  onExitToStreet: () => void;
  onOpenPortfolio: () => void;
}

export function BuildingInterior({
  landmark,
  timeOfDay,
  onTimeChange,
  onExitToStreet,
  onOpenPortfolio,
}: BuildingInteriorProps) {
  const isBazaar = landmark.districtId === 'bazaar';
  const isIIIT = landmark.districtId === 'bhagalpur-para';
  const [inspectProjectId, setInspectProjectId] = useState<string | null>(null);

  return (
    <div
      className="interior-scene"
      style={{ '--interior-accent': landmark.accentHex } as React.CSSProperties}
    >
      {/* Top Archival Navigation Bar */}
      <header className="interior-topbar">
        <div className="world-hud-group">
          <button type="button" className="hud-btn" onClick={onExitToStreet}>
            <ArrowLeft size={16} />
            <span>Back to Street</span>
          </button>
          <button type="button" className="hud-btn hud-btn-primary" onClick={onOpenPortfolio}>
            <FileText size={16} />
            <span>Quick Portfolio</span>
          </button>
        </div>

        <TimeOfDayToggle value={timeOfDay} onChange={onTimeChange} />
      </header>

      {/* Architectural Room Backdrop */}
      <main className="interior-hall">
        <div className="interior-arch-banner">
          <div className="interior-arch-text">
            <span className="interior-tag">
              <MapPin size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              {landmark.tag} · INSIDE {landmark.label.toUpperCase()}
            </span>
            <h1 className="interior-title">{landmark.label}</h1>
            <p className="interior-subtitle">{landmark.subtitle}</p>
            <p className="interior-desc">{landmark.detail}</p>

            <div className="interior-cta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setInspectProjectId(projects[0].id)}
              >
                <Box size={17} />
                <span>{isBazaar ? 'Inspect Projects' : 'Inspect Model'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary-dark"
                onClick={onExitToStreet}
              >
                <ArrowLeft size={17} />
                <span>Step Outside</span>
              </button>
            </div>
          </div>

          {/* Crisp transparent building facade framed as the interior doorway centerpiece */}
          <div className="interior-sprite-frame">
            <img
              src={landmark.spriteSrc}
              alt={landmark.label}
              className="interior-sprite-img"
              draggable={false}
            />
          </div>
        </div>

        {/* Distinct IIIT Bhagalpur campus architecture ribbon */}
        {isIIIT && (
          <div className="iiit-ribbon">
            <span className="iiit-ribbon-badge">IIIT BHAGALPUR</span>
            <span>
              Indian Institute of Information Technology, Bhagalpur — Academic Block,
              Mechanical &amp; Automation Workshop, and AI/ML Lab.
            </span>
          </div>
        )}

        {/* Interactive Interior Stations / Aisles / Rooms */}
        {isBazaar ? (
          <section className="interior-shelves" aria-label="Bazaar project shelves">
            <h2 className="interior-section-heading">Supermarket Shelves — Projects</h2>
            <div className="interior-shelf-grid">
              {projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  className="shelf-package-card"
                  style={
                    {
                      '--pkg-bg': proj.boxColor,
                      '--pkg-accent': proj.accentColor,
                    } as React.CSSProperties
                  }
                  onClick={() => setInspectProjectId(proj.id)}
                >
                  <span className="shelf-pkg-cat">{proj.category}</span>
                  <strong className="shelf-pkg-name">{proj.name}</strong>
                  <span className="shelf-pkg-status">{proj.status.toUpperCase()}</span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="interior-shelves" aria-label="Interior rooms">
            <h2 className="interior-section-heading">
              Explore Rooms Inside {landmark.label}
            </h2>
            <div className="interior-room-grid">
              {landmark.interiorRooms.map((room, i) => (
                <article key={room.id} className="interior-room-card">
                  <span className="interior-room-num mono-data">
                    0{i + 1} / {room.role}
                  </span>
                  <h3 className="interior-room-title">{room.title}</h3>
                  <p className="interior-room-desc">{room.description}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Lazy-Loaded 3D Showcase modal inside the building */}
      {inspectProjectId && (
        <Suspense
          fallback={
            <div className="showcase-backdrop" role="status">
              <div className="hud-btn hud-btn-primary">Loading showcase…</div>
            </div>
          }
        >
          <Showcase3DModal
            landmark={landmark}
            initialProjectId={inspectProjectId}
            onClose={() => setInspectProjectId(null)}
            onOpenPortfolio={() => {
              setInspectProjectId(null);
              onOpenPortfolio();
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
