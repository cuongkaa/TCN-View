import { useState } from 'react';
import { ArrowRight, Disc3, SkipBack, SkipForward } from 'lucide-react';
import { SPOTIFY_TRACKS } from '../data/portfolioData';
import SpotifyTrackList from './SpotifyTrackList';

export default function SpotifySection() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const currentTrack = SPOTIFY_TRACKS[currentTrackIndex] || SPOTIFY_TRACKS[0];

  const handleSelectTrack = (index) => {
    if (index === currentTrackIndex) return;
    setIframeLoaded(false);
    setCurrentTrackIndex(index);
  };

  const handlePrev = () => {
    const prevIndex = (currentTrackIndex - 1 + SPOTIFY_TRACKS.length) % SPOTIFY_TRACKS.length;
    handleSelectTrack(prevIndex);
  };

  const handleNext = () => {
    const nextIndex = (currentTrackIndex + 1) % SPOTIFY_TRACKS.length;
    handleSelectTrack(nextIndex);
  };

  return (
    <section className="spotify-section" aria-labelledby="spotify-title">
      <div className="spotify-card">
        <div className="spotify-copy">
          <h2 id="spotify-title">
            Một chút âm nhạc.
            <br />
            <span>Và thật nhiều ý tưởng.</span>
          </h2>
          <p className="spotify-description">
            Những giai điệu đồng hành cùng tôi trong quá trình biến ý tưởng thành hiện thực. Hãy
            nghe thử danh sách phát tôi thường bật mỗi ngày.
          </p>

          <div className="spotify-now-playing-pill">
            <span className="spotify-pulse-dot" />
            <span className="spotify-now-playing-text">
              Đang chọn: <strong>{currentTrack.title}</strong> — {currentTrack.artist}
            </span>
          </div>

          <div className="spotify-controls-row">
            <div className="spotify-nav-buttons">
              <button
                type="button"
                className="spotify-icon-btn"
                onClick={handlePrev}
                title="Bài trước"
                aria-label="Bài trước"
              >
                <SkipBack size={18} />
              </button>
              <span className="spotify-track-counter">
                {String(currentTrackIndex + 1).padStart(2, '0')} / {String(SPOTIFY_TRACKS.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="spotify-icon-btn"
                onClick={handleNext}
                title="Bài tiếp theo"
                aria-label="Bài tiếp theo"
              >
                <SkipForward size={18} />
              </button>
            </div>

            <a
              className="spotify-open-link"
              href={currentTrack.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Disc3 size={17} />
              <span>Nghe trên Spotify</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <div className="spotify-player-frame">
          <div className="spotify-embed-container">
            {!iframeLoaded && (
              <div className="spotify-player-skeleton" aria-hidden="true">
                <div className="spotify-skeleton-header">
                  <span className="skeleton-block spotify-skeleton-cover" />
                  <div className="spotify-skeleton-copy">
                    <span className="skeleton-block spotify-skeleton-title" />
                    <span className="skeleton-block spotify-skeleton-subtitle" />
                  </div>
                </div>
              </div>
            )}

            <iframe
              key={currentTrack.id}
              title={`Spotify: ${currentTrack.artist} - ${currentTrack.title}`}
              src={currentTrack.embedUrl}
              width="100%"
              height="152"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className={`spotify-iframe ${iframeLoaded ? 'is-loaded' : ''}`}
              onLoad={() => setIframeLoaded(true)}
              style={{ borderRadius: '12px', display: 'block' }}
            />
          </div>

          <SpotifyTrackList
            tracks={SPOTIFY_TRACKS}
            currentIndex={currentTrackIndex}
            onSelectTrack={handleSelectTrack}
          />
        </div>
      </div>
    </section>
  );
}
