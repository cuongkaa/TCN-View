import { Play } from 'lucide-react';

export default function SpotifyTrackList({ tracks, currentIndex, onSelectTrack }) {
  return (
    <div className="spotify-tracklist-wrapper">
      <div className="spotify-tracklist-header">
        <span>Danh sách bài hát ({tracks.length})</span>
        <span className="spotify-tracklist-sub">Chọn bài để phát</span>
      </div>
      <div className="spotify-tracklist" role="list">
        {tracks.map((track, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={track.id}
              type="button"
              role="listitem"
              className={`spotify-track-item ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectTrack(idx)}
            >
              <span className="spotify-track-num">
                {isActive ? (
                  <span className="spotify-bars" aria-label="Đang chọn">
                    <span className="spotify-bar" />
                    <span className="spotify-bar" />
                    <span className="spotify-bar" />
                  </span>
                ) : (
                  String(idx + 1).padStart(2, '0')
                )}
              </span>
              <div className="spotify-track-meta">
                <span className="spotify-track-name">{track.title}</span>
                <span className="spotify-track-artist">{track.artist}</span>
              </div>
              {isActive ? (
                <span className="spotify-track-badge">Đang chọn</span>
              ) : (
                <span className="spotify-track-play-hover" aria-hidden="true">
                  <Play size={13} fill="currentColor" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
