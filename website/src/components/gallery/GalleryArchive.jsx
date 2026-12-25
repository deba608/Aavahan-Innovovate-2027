import { GALLERY_LOGOS } from '../../data/gallery.js';

const FILTERS = [
  ['ALL', 'All Memories'],
  ['INNOVOVATE', 'INNOVOVATE'],
  ['AAVAHAN', 'AAVAHAN'],
];

/**
 * Interactive filterable archive revealed after the pinned Night King sequence
 * (and shown directly for users with prefers-reduced-motion).
 */
export default function GalleryArchive({ photos, filter, setFilter, onSelect }) {
  const shown = filter === 'ALL' ? photos : photos.filter(p => p.fest === filter);

  return (
    <div className="fa-archive" id="gallery-archive">
      <div className="fa-archive-inner">
        <header className="fa-archive-head">
          <div className="fa-crest-row" aria-hidden="true">
            <img src={GALLERY_LOGOS.INNOVOVATE} alt="" />
            <img className="fa-crest-cross" src={GALLERY_LOGOS.cross} alt="" />
            <img src={GALLERY_LOGOS.AAVAHAN} alt="" />
          </div>
          <h2>The Legacy Continues</h2>
          <p className="fa-archive-sub">INNOVOVATE × AAVAHAN 2027</p>
          <div className="fa-filters" role="group" aria-label="Filter gallery memories">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`fa-filter-chip ${key === 'INNOVOVATE' ? 'is-inno' : key === 'AAVAHAN' ? 'is-aavahan' : ''}`}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="fa-archive-tally" aria-live="polite">
            {shown.length} {shown.length === 1 ? 'memory' : 'memories'}
          </p>
        </header>

        <ul className="fa-grid">
          {shown.map(photo => {
            const isInno = photo.fest === 'INNOVOVATE';
            const logo = isInno ? GALLERY_LOGOS.INNOVOVATE : GALLERY_LOGOS.AAVAHAN;
            return (
              <li key={photo.id} className="fa-grid-item">
                <button
                  type="button"
                  className={`fa-card ${isInno ? 'is-inno' : 'is-aavahan'}`}
                  onClick={() => onSelect(photo)}
                  aria-label={`${photo.title} — ${photo.fest}. Open full view`}
                >
                  <span className="fa-card-media">
                    <img
                      src={photo.src}
                      width={photo.w}
                      height={photo.h}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="fa-corner tl" aria-hidden="true" />
                    <span className="fa-corner tr" aria-hidden="true" />
                    <span className="fa-corner bl" aria-hidden="true" />
                    <span className="fa-corner br" aria-hidden="true" />
                    <span className={`fa-badge ${isInno ? 'is-inno' : 'is-aavahan'}`}>
                      <img src={logo} alt={photo.fest} />
                    </span>
                  </span>
                  <span className="fa-card-foot">
                    <span className="fa-card-title">{photo.title}</span>
                    <span className="fa-card-fest">{photo.fest}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
