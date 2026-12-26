import { useCallback, useMemo, useState } from 'react';
import { Page } from '../chamber/ui.jsx';
import { galleryPhotos } from '../data/gallery.js';
import GalleryArchive from '../components/gallery/GalleryArchive.jsx';
import GalleryLightbox from '../components/gallery/GalleryLightbox.jsx';
import '../components/gallery/gallery.css';

export default function GalleryPage() {
  const [filter, setFilter] = useState('ALL');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const shownPhotos = useMemo(
    () => (filter === 'ALL' ? galleryPhotos : galleryPhotos.filter(p => p.fest === filter)),
    [filter]
  );

  const openPhoto = useCallback((photo) => {
    const idx = shownPhotos.findIndex(p => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }, [shownPhotos]);

  return (
    <Page
      title="Gallery"
      picture="/gallery/night-king/frames/frame_0100.webp"
      wide
      lead="All memories from AAVAHAN × INNOVOVATE at SUIIT."
    >
      <div className="fa-archive-page">
        <GalleryArchive
          photos={galleryPhotos}
          filter={filter}
          setFilter={setFilter}
          onSelect={openPhoto}
        />
      </div>
      <GalleryLightbox
        photos={shownPhotos}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </Page>
  );
}
