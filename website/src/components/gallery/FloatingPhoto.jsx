import { forwardRef } from 'react';
import { GALLERY_LOGOS } from '../../data/gallery.js';

/**
 * Metallic fantasy artifact frame for floating scroll-choreographed photographs.
 * Uses actual INNOVOVATE / AAVAHAN logos physically seated on the frame edge.
 */
const FloatingPhoto = forwardRef(function FloatingPhoto({ photo, onSelect }, ref) {
  const isInno = photo.fest === 'INNOVOVATE';
  const logo = isInno ? GALLERY_LOGOS.INNOVOVATE : GALLERY_LOGOS.AAVAHAN;

  return (
    <button
      ref={ref}
      type="button"
      className={`fa-float ${isInno ? 'is-inno' : 'is-aavahan'}`}
      onClick={() => onSelect(photo)}
      aria-label={`${photo.title} — ${photo.fest}. Open full view`}
    >
      <span className="fa-frame">
        <img
          src={photo.src}
          width={photo.w}
          height={photo.h}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          draggable="false"
        />
        <span className="fa-frost-sheen" aria-hidden="true" />
        <span className="fa-corner tl" aria-hidden="true" />
        <span className="fa-corner tr" aria-hidden="true" />
        <span className="fa-corner bl" aria-hidden="true" />
        <span className="fa-corner br" aria-hidden="true" />
        <span className={`fa-badge ${isInno ? 'is-inno' : 'is-aavahan'}`}>
          <img src={logo} alt={photo.fest} draggable="false" />
        </span>
        <span className="fa-caption">{photo.title}</span>
      </span>
    </button>
  );
});

export default FloatingPhoto;
