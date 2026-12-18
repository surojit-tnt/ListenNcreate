import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import CoverArtwork from '../components/CoverArtwork.jsx'
import { featuredTrack } from '../data/listenerCatalog.js'
import { getListenerCatalog } from '../services/musicApi.js'

const initialCatalog = { status: 'loading', tracks: [], albums: [], error: null }

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
}

function BrandMark() {
  return (
    <svg className="listener-brand-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="5" fill="#1b1c18" />
      <circle cx="18" cy="18" r="13" stroke="#70634c" />
      <circle cx="18" cy="18" r="9" stroke="#e1c28d" strokeDasharray="2 2" />
      <circle cx="18" cy="18" r="3.5" fill="#e1c28d" />
      <circle cx="18" cy="18" r="1" fill="#1b1c18" />
    </svg>
  )
}

function Icon({ name }) {
  const paths = {
    play: <path d="m8 5 12 7-12 7V5Z" />,
    pause: <path d="M8 5h3v14H8zM15 5h3v14h-3z" />,
    previous: <path d="M6 5v14m12-14-10 7 10 7V5Z" />,
    next: <path d="M18 5v14M6 5l10 7-10 7V5Z" />,
    person: <><circle cx="12" cy="8" r="3.2" /><path d="M5 20c.4-3.1 3.1-5 7-5s6.6 1.9 7 5" /></>,
    verified: <><path d="m12 3 2.2 1.2 2.5.1 1.1 2.2 2 1.5-.5 2.4.5 2.5-2 1.5-1.1 2.2-2.5.1L12 18l-2.2-1.3-2.5-.1-1.1-2.2-2-1.5.5-2.5-.5-2.4 2-1.5 1.1-2.2 2.5-.1L12 3Z" /><path d="m8.5 10.7 2.2 2.1 4.8-4.6" /></>,
  }

  return (
    <svg className={`listener-icon listener-icon--${name}`} viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function Header({ profileOpen, onProfileToggle }) {
  return (
    <header className="listener-header">
      <div className="listener-header-inner">
        <Link className="listener-brand" to="/browse" aria-label="ListenNCreate browse home">
          <BrandMark />
          <span>ListenNCreate</span>
        </Link>

        <nav className="listener-nav" aria-label="Main navigation">
          <NavLink className={({ isActive }) => isActive ? 'is-current' : ''} to="/browse" end>Browse</NavLink>
          <a href="#albums">Albums</a>
          <Link to="/artist/workspace">Artist Workspace</Link>
        </nav>

        <div className="listener-account">
          <span className="listener-role"><span />Listener</span>
          <button
            className="account-trigger"
            type="button"
            aria-label="Account access"
            aria-expanded={profileOpen}
            aria-controls={profileOpen ? 'account-popover' : undefined}
            onClick={onProfileToggle}
          >
            <Icon name="person" />
          </button>
          {profileOpen && (
            <div className="account-popover" id="account-popover">
              <span className="account-popover-label">Listener account</span>
              <Link to="/auth/sign-in">Account access</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function SessionStrip({ catalogStatus }) {
  const sessionLabel = catalogStatus === 'ready' ? 'Listener Archive Lounge • Direct Turntable Feed' : 'Listener Archive Lounge • Connecting to archive'

  return (
    <section className="session-strip" aria-label="Listening session details">
      <div className="session-copy">
        <span className="session-indicator" aria-hidden="true" />
        <div>
          <span className="eyebrow">Session Mode</span>
          <strong>{sessionLabel}</strong>
        </div>
      </div>
      <div className="session-badges">
        <span className="format-badge"><span className="equalizer-glyph" aria-hidden="true">▥</span> FLAC 24-bit / 96kHz lossless</span>
        <span className="pressing-badge">Lacquer Cut Ready</span>
      </div>
    </section>
  )
}

function FeaturedRelease({ onLoad }) {
  return (
    <section className="featured-release" aria-labelledby="featured-title">
      <div className="featured-artwork-wrap">
        <div className="featured-artwork-frame">
          <CoverArtwork title={featuredTrack.title} artist={featuredTrack.artist} variant="feature" imageUrl={featuredTrack.imageUrl} priority />
          <div className="featured-artwork-meta">
            <span>CAT. LNC-024</span>
            <span>180g Virgin Wax</span>
          </div>
        </div>
      </div>

      <div className="featured-copy">
        <div className="featured-kicker">
          <span>Curated Archival Spotlight</span><i aria-hidden="true">•</i><span>Edition 04</span>
        </div>
        <div className="featured-heading">
          <h1 id="featured-title">Midnight Resonance</h1>
          <p><strong>Aperture in D Minor</strong><span>•</span><span>Kaelen Voss</span></p>
        </div>
        <p className="featured-description">
          Captured during an uninterrupted single-take tape capture at Studio Bell, this master recording preserves the acoustic decay of the hall. Pressed without compression or dynamic limitation for discerning domestic reproduction.
        </p>
        <div className="release-specs" aria-label="Release details">
          <div><span>Master Source</span><strong>24-bit / 96kHz</strong></div>
          <div><span>Track Length</span><strong>04:18</strong></div>
          <div><span>Sleeve Matrix</span><strong className="mono">LNC-024-A</strong></div>
        </div>
        <div className="featured-actions">
          <button className="feature-button" type="button" onClick={onLoad}>
            <Icon name="play" />Load Master
          </button>
          <span className="master-credit"><Icon name="verified" />Lacquers cut by Master Engineer J. Albers</span>
        </div>
      </div>
    </section>
  )
}

function CatalogStateTabs({ value, onChange }) {
  const states = [
    ['live', 'Live Vault'],
    ['empty', 'Simulate Empty'],
    ['error', 'Simulate Error'],
  ]

  return (
    <div className="catalog-state-tabs" role="group" aria-label="Catalog display state">
      {states.map(([state, label]) => (
        <button
          key={state}
          type="button"
          aria-pressed={value === state}
          className={value === state ? 'is-selected' : ''}
          onClick={() => onChange(state)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function EmptyState({ title, description, actionLabel, onAction, error = false }) {
  return (
    <div className={`catalog-empty${error ? ' catalog-error' : ''}`} role="status">
      <div className="empty-icon" aria-hidden="true">{error ? '!' : '≋'}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && <button type="button" className={`secondary-button${error ? ' secondary-button--brass' : ''}`} onClick={onAction}>{actionLabel}</button>}
    </div>
  )
}

function TrackRows({ tracks, selectedId, onSelect }) {
  return (
    <div className="track-list">
      {tracks.map((track) => (
        <article className={`track-row${selectedId === track.id ? ' is-current' : ''}`} key={track.id}>
          <div className="track-main">
            <button
              className="track-select"
              type="button"
              aria-label={track.uri ? `Play ${track.title}` : `Load ${track.title} into the player`}
              aria-pressed={selectedId === track.id}
              onClick={() => onSelect(track)}
            >
              <Icon name="play" />
            </button>
            <CoverArtwork title={track.title} artist={track.artist} variant={track.artwork} imageUrl={track.imageUrl} compact />
            <div className="track-copy">
              <strong>{track.title}</strong>
              <span>{track.artist}</span>
            </div>
          </div>
          <div className="track-details">
            <span className="track-format">{track.format}</span>
            <span className="track-duration">{track.duration || '—:—'}</span>
          </div>
        </article>
      ))}
    </div>
  )
}

function CatalogPanel({ state, catalog, selectedId, onSelect, onRetry, onSignIn }) {
  if (state === 'empty') {
    return <EmptyState title="No archived tracks found in this category" description="The archive ledger contains no active cut masters matching this category. Deep vault indexing is updated during scheduled archival represses." actionLabel="Return to Vault" onAction={onRetry} />
  }

  if (state === 'error') {
    return <EmptyState title="Unable to fetch master catalog" description="The catalog connection could not be completed. Retry to request the archive again." actionLabel="Retry Connection" onAction={onRetry} error />
  }

  if (catalog.status === 'loading') {
    return <EmptyState title="Reading the archive" description="Fetching your catalog and album records." />
  }

  if (catalog.status === 'unauthorized') {
    return <EmptyState title="Listener access required" description="Sign in with a listener account to browse the protected catalog." actionLabel="Sign In" onAction={onSignIn} />
  }

  if (catalog.status === 'error') {
    return <EmptyState title="Unable to fetch master catalog" description={catalog.error || 'The catalog connection could not be completed.'} actionLabel="Retry Connection" onAction={onRetry} error />
  }

  if (catalog.tracks.length === 0) {
    return <EmptyState title="No archived tracks yet" description="Your listener archive does not have any available masters." />
  }

  return <TrackRows tracks={catalog.tracks} selectedId={selectedId} onSelect={onSelect} />
}

function FrequencyPanel() {
  const bars = [30, 45, 80, 65, 40, 90, 100, 75, 35, 60, 50, 25, 70, 85, 55, 30]

  return (
    <section className="frequency-panel" aria-label="Audio frequency display preview">
      <div className="frequency-heading">
        <span className="frequency-icon" aria-hidden="true">⌁</span>
        <div><span className="eyebrow">Frequency Telemetry</span><strong>Unattenuated Pure Master Feed</strong></div>
      </div>
      <div className="frequency-visual" aria-hidden="true">
        {bars.map((height, index) => <span key={`${height}-${index}`} style={{ height: `${height}%` }} />)}
      </div>
      <div className="phase-value"><span>Phase Alignment:</span><strong>0.0° Neutral</strong></div>
    </section>
  )
}

function AlbumGrid({ albums, status }) {
  return (
    <section className="albums-section" id="albums" aria-labelledby="albums-title">
      <div className="section-heading-row">
        <div>
          <span className="eyebrow">Physical Editions <i aria-hidden="true">•</i> Archival Repertoire</span>
          <h2 id="albums-title">Browsable Master Albums</h2>
        </div>
        <span className="catalog-years">Listener archive</span>
      </div>
      {status === 'loading' ? (
        <p className="album-state">Loading album records…</p>
      ) : status !== 'ready' ? (
        <p className="album-state">Sign in with a listener account to load albums.</p>
      ) : albums.length === 0 ? (
        <p className="album-state">No albums are available in this archive yet.</p>
      ) : (
        <div className="album-grid">
          {albums.map((album) => (
            <article className="album-card" key={album.id}>
              <div className="album-artwork">
                <CoverArtwork title={album.title} artist={album.artist} variant={album.artwork} imageUrl={album.imageUrl} />
              </div>
              <div className="album-copy">
                <strong>{album.title}</strong>
                <span>{album.artist}</span>
                <small>{album.details}</small>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function MiniPlayer({ currentTrack, isPlaying, currentTime, duration, volume, playerError, onTogglePlayback, onPrevious, onNext, onSeek, onVolumeChange }) {
  const hasAudio = Boolean(currentTrack?.uri)

  return (
    <aside className="mini-player" aria-label="Audio player">
      <div className="mini-player-inner">
        <div className="mini-player-track">
          {currentTrack ? (
            <CoverArtwork title={currentTrack.title} artist={currentTrack.artist} variant={currentTrack.artwork} imageUrl={currentTrack.imageUrl} compact />
          ) : (
            <div className="player-art-placeholder" aria-hidden="true">◎</div>
          )}
          <div className="mini-player-copy">
            <strong>{currentTrack?.title || 'Select a master to begin'}</strong>
            <span>{playerError || (currentTrack ? `${currentTrack.artist} • ${currentTrack.format}` : 'Your selected archive track will appear here')}</span>
          </div>
        </div>

        <div className="mini-player-controls">
          <div className="transport-buttons">
            <button type="button" aria-label="Previous track" onClick={onPrevious}><Icon name="previous" /></button>
            <button className="transport-play" type="button" disabled={!hasAudio} aria-label={hasAudio ? (isPlaying ? 'Pause playback' : 'Start playback') : 'Playback unavailable: no audio source'} title={hasAudio ? undefined : 'Select a track with an audio source'} onClick={onTogglePlayback}>
              <Icon name={isPlaying ? 'pause' : 'play'} />
            </button>
            <button type="button" aria-label="Next track" onClick={onNext}><Icon name="next" /></button>
          </div>
          <div className="player-progress" style={{ '--play-progress': duration ? `${(currentTime / duration) * 100}%` : '0%' }}>
            <span>{hasAudio ? formatTime(currentTime) : '00:00'}</span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              disabled={!hasAudio || !duration}
              aria-label="Seek through current track"
              onChange={(event) => onSeek(Number(event.target.value))}
            />
            <span>{hasAudio && duration ? formatTime(duration) : '00:00'}</span>
          </div>
        </div>

        <div className="mini-player-volume">
          <label htmlFor="player-volume">Volume</label>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4z" /><path d="M16 9a4 4 0 010 6m2-9a8 8 0 010 12" /></svg>
          <input id="player-volume" type="range" min="0" max="1" step="0.01" value={volume} disabled={!hasAudio} onChange={(event) => onVolumeChange(Number(event.target.value))} />
          <span>{playerError ? 'Unavailable' : hasAudio ? 'Lossless' : 'Archive'}</span>
        </div>
      </div>
    </aside>
  )
}
export default function ListenerPage() {
  const navigate = useNavigate()
  const [catalog, setCatalog] = useState(initialCatalog)
  const [catalogState, setCatalogState] = useState('live')
  const [reloadKey, setReloadKey] = useState(0)
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [playerError, setPlayerError] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    setCatalog(initialCatalog)

    getListenerCatalog(controller.signal)
      .then((result) => {
        setCatalog({ status: 'ready', ...result, error: null })
        setCurrentTrack((selected) => selected || result.tracks[0] || null)
      })
      .catch((error) => {
        if (error.name === 'AbortError') return
        if (error.status === 401 || error.status === 403) {
          setCatalog({ status: 'unauthorized', tracks: [], albums: [], error: null })
          if (error.status === 401) navigate('/auth/sign-in', { replace: true })
        } else {
          setCatalog({ status: 'error', tracks: [], albums: [], error: error.message })
        }
      })

    return () => controller.abort()
  }, [reloadKey, navigate])

  function selectTrack(track) {
    setCurrentTrack(track)
    setCurrentTime(0)
    setDuration(0)
    setPlayerError('')
    setIsPlaying(false)

    const audio = audioRef.current
    if (!audio) return
    audio.pause()

    if (!track.uri) {
      audio.removeAttribute('src')
      audio.load()
      setPlayerError('No audio source is attached to this spotlight.')
      return
    }

    audio.src = track.uri
    audio.volume = volume
    audio.load()
    audio.play().catch(() => {
      setIsPlaying(false)
      setPlayerError('Playback could not start. Check the audio source and try again.')
    })
  }

  function togglePlayback() {
    const audio = audioRef.current
    if (!audio || !currentTrack?.uri) return

    if (audio.paused) {
      audio.play().catch(() => setPlayerError('Playback could not start. Check the audio source and try again.'))
    } else {
      audio.pause()
    }
  }

  function cycleTrack(direction) {
    if (catalog.tracks.length === 0) return
    const index = catalog.tracks.findIndex((track) => track.id === currentTrack?.id)
    const nextIndex = index < 0
      ? (direction > 0 ? 0 : catalog.tracks.length - 1)
      : (index + direction + catalog.tracks.length) % catalog.tracks.length
    selectTrack(catalog.tracks[nextIndex])
  }

  function seekTo(time) {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }

  function changeVolume(nextVolume) {
    setVolume(nextVolume)
    if (audioRef.current) audioRef.current.volume = nextVolume
  }

  function retryCatalog() {
    setCatalogState('live')
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="listener-page" id="browse-top">
      <Header profileOpen={profileOpen} onProfileToggle={() => setProfileOpen((open) => !open)} />
      <main className="listener-main">
        <div className="listener-content">
          <SessionStrip catalogStatus={catalog.status} />
          <FeaturedRelease onLoad={() => selectTrack(featuredTrack)} />

          <section className="catalog-section" aria-labelledby="catalog-title">
            <div className="catalog-heading-row">
              <div>
                <span className="eyebrow">Acoustic Repository</span>
                <h2 id="catalog-title">Catalog Tracklist</h2>
              </div>
              <CatalogStateTabs value={catalogState} onChange={setCatalogState} />
            </div>
            <CatalogPanel
              state={catalogState}
              catalog={catalog}
              selectedId={currentTrack?.id}
              onSelect={selectTrack}
              onRetry={retryCatalog}
              onSignIn={() => navigate('/auth/sign-in')}
            />
          </section>

          <FrequencyPanel />
          <AlbumGrid albums={catalog.albums} status={catalog.status} />
        </div>
      </main>

      <footer className="listener-footer">
        <div>
          <strong>ListenNCreate</strong>
          <p>Independent archival pressing and deep-listening lounge.</p>
          <small>The spotlight is editorial content; track and album records load from your listener API.</small>
        </div>
        <span>© 2026 ListenNCreate Records · Uncompressed pure fidelity</span>
      </footer>

      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onPlay={() => { setIsPlaying(true); setPlayerError('') }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => { setIsPlaying(false); setCurrentTime(0) }}
        onError={() => {
          if (audioRef.current?.getAttribute('src')) setPlayerError('The selected audio source could not be loaded.')
        }}
      />
      <MiniPlayer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        playerError={playerError}
        onTogglePlayback={togglePlayback}
        onPrevious={() => cycleTrack(-1)}
        onNext={() => cycleTrack(1)}
        onSeek={seekTo}
        onVolumeChange={changeVolume}
      />
    </div>
  )
}



