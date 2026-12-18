import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { createAlbum, uploadMaster } from '../services/artistApi.js'

function Icon({ name }) {
  const paths = {
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    browse: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    album: <><rect x="4" y="4" width="14" height="14" rx="1" /><path d="M8 8h12v12H8z" /></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4" /><path d="M5 14v5h14v-5" /></>,
    play: <path d="m8 5 12 7-12 7V5Z" />,
    pause: <path d="M8 5h3v14H8zM15 5h3v14h-3z" />,
    previous: <path d="M6 5v14m12-14-10 7 10 7V5Z" />,
    next: <path d="M18 5v14M6 5l10 7-10 7V5Z" />,
    person: <><circle cx="12" cy="8" r="3.2" /><path d="M5 20c.4-3.1 3.1-5 7-5s6.6 1.9 7 5" /></>,
    record: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5.8" /><circle cx="12" cy="12" r="1.4" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  }

  return (
    <svg className={'artist-icon artist-icon--' + name} viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function BrandMark() {
  return (
    <svg className="artist-brand-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="5" fill="#1b1c18" />
      <circle cx="18" cy="18" r="13" stroke="#70634c" />
      <circle cx="18" cy="18" r="9" stroke="#e1c28d" strokeDasharray="2 2" />
      <circle cx="18" cy="18" r="3.5" fill="#e1c28d" />
      <circle cx="18" cy="18" r="1" fill="#1b1c18" />
    </svg>
  )
}

function ArtistSidebar({ trackCount, albumCount }) {
  return (
    <aside className="artist-sidebar">
      <Link className="artist-sidebar-brand" to="/browse">
        <BrandMark />
        <span>ListenNCreate <i>Studio</i></span>
      </Link>
      <nav className="artist-side-nav" aria-label="Studio navigation">
        <NavLink to="/artist/workspace" className={({ isActive }) => isActive ? 'is-current' : ''}>
          <Icon name="record" /> Master Vault
        </NavLink>
        <Link to="/browse"><Icon name="browse" /> Listener Archive</Link>
      </nav>
      <div className="artist-sidebar-note">
        <span className="artist-sidebar-note-label">This visit</span>
        <strong>{trackCount} {trackCount === 1 ? 'track' : 'tracks'} · {albumCount} {albumCount === 1 ? 'album' : 'albums'}</strong>
        <p>The API does not provide an artist library listing. This inventory is held in this page until it is closed or refreshed.</p>
      </div>
    </aside>
  )
}

function ArtistHeader() {
  return (
    <header className="artist-header">
      <div className="artist-header-inner">
        <Link className="artist-mobile-brand" to="/browse"><BrandMark /><span>ListenNCreate</span></Link>
        <nav className="artist-top-nav" aria-label="Main navigation">
          <Link to="/browse">Browse</Link>
          <a href="#albums">Albums</a>
          <NavLink to="/artist/workspace" className={({ isActive }) => isActive ? 'is-active' : ''}>Artist Workspace</NavLink>
        </nav>
        <div className="artist-header-actions">
          <span className="artist-mode"><i /> Artist workspace</span>
          <Link className="artist-account" to="/auth/sign-in" aria-label="Sign in to your account">
            <Icon name="person" />
          </Link>
        </div>
      </div>
    </header>
  )
}

function Feedback({ value, onDismiss }) {
  if (!value) return null
  const error = value.kind === 'error'

  return (
    <div className={'artist-feedback artist-feedback--' + value.kind} role={error ? 'alert' : 'status'} aria-live={error ? 'assertive' : 'polite'}>
      <span className="artist-feedback-mark" aria-hidden="true">{error ? '!' : <Icon name="check" />}</span>
      <p>{value.text}</p>
      {value.signIn && <Link to="/auth/sign-in">Sign in</Link>}
      <button type="button" onClick={onDismiss} aria-label="Dismiss message">×</button>
    </div>
  )
}

function errorFeedback(error, action) {
  if (error.status === 401 || error.status === 403) {
    return {
      kind: 'error',
      text: 'The server denied this request. Sign in with an artist account to ' + action + '.',
      signIn: true,
    }
  }
  if (error.status === 400 || error.status === 422) {
    return { kind: 'error', text: 'The server rejected this ' + action + '. Check the details and try again.' }
  }
  return { kind: 'error', text: error.message || 'The request could not be completed. Please try again.' }
}

function UploadCard({ onUploaded }) {
  const fileInputRef = useRef(null)
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState(null)

  function chooseFile(nextFile) {
    if (!nextFile) return
    setFile(nextFile)
    setFeedback(null)
    if (!title.trim()) {
      const name = nextFile.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()
      if (name) setTitle(name)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (!title.trim() || !file || pending) return
    setPending(true)
    setFeedback(null)
    try {
      const result = await uploadMaster({ title, file })
      if (!result.track) {
        setFeedback({ kind: 'error', text: 'The upload request completed, but the server did not return a track record. Refreshing this page cannot recover it because no artist library endpoint is available.' })
        return
      }
      onUploaded({ ...result.track, title: result.track.title || title.trim() })
      setTitle('')
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setFeedback({ kind: 'success', text: 'Track uploaded. It is available in this session for album selection.' })
    } catch (error) {
      setFeedback(errorFeedback(error, 'upload a track'))
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="artist-card artist-upload-card" aria-labelledby="upload-title">
      <div className="artist-card-heading">
        <h2 id="upload-title"><span className="artist-heading-icon"><Icon name="upload" /></span>Upload Track</h2>
        <span className="artist-stage">Stage 01</span>
      </div>
      <p className="artist-card-intro">Send an audio master to your artist archive.</p>
      <Feedback value={feedback} onDismiss={() => setFeedback(null)} />

      <form className="artist-upload-form" onSubmit={submit}>
        <input
          ref={fileInputRef}
          className="artist-file-input"
          type="file"
          accept="audio/*"
          aria-label="Choose an audio file"
          onChange={(event) => chooseFile(event.target.files?.[0])}
        />
        <div
          className={'artist-dropzone' + (dragging ? ' is-dragging' : '') + (file ? ' has-file' : '')}
          onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            chooseFile(event.dataTransfer.files?.[0])
          }}
        >
          <span className="artist-drop-icon"><Icon name="upload" /></span>
          <strong>{file ? file.name : 'Drag and drop an audio master'}</strong>
          <span>{file ? 'Selected audio file' : 'or choose a file from your device'}</span>
          {!file && <button type="button" className="artist-browse-file" onClick={() => fileInputRef.current?.click()}>Choose audio file</button>}
          {file && <button type="button" className="artist-browse-file" onClick={() => fileInputRef.current?.click()}>Replace file</button>}
          <small>Audio file · uploaded to the archive</small>
        </div>

        <label className="artist-field">
          <span>Track title</span>
          <input
            type="text"
            name="track-title"
            value={title}
            onChange={(event) => { setTitle(event.target.value); setFeedback(null) }}
            placeholder="Name this master"
            maxLength={120}
            required
          />
        </label>

        {pending && (
          <div className="artist-upload-progress" role="status" aria-live="polite">
            <span className="artist-progress-spinner" aria-hidden="true" />
            <span><strong>Sending master</strong><small>Waiting for the archive to confirm the upload</small></span>
          </div>
        )}

        <button className="artist-primary-button" type="submit" disabled={pending || !title.trim() || !file}>
          {pending ? 'Uploading…' : 'Upload master'} <Icon name="arrow" />
        </button>
      </form>
    </section>
  )
}

function AlbumCard({ tracks, selectedIds, onToggle, albumTitle, setAlbumTitle, onCreated }) {
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const selectedCount = selectedIds.size

  async function submit(event) {
    event.preventDefault()
    if (!albumTitle.trim() || selectedCount === 0 || pending) return
    setPending(true)
    setFeedback(null)
    const selectedTracks = tracks.filter((track) => track.id && selectedIds.has(track.id))
    try {
      const result = await createAlbum({ title: albumTitle, musicIds: selectedTracks.map((track) => track.id) })
      onCreated({
        id: result.album?._id || result.album?.id || null,
        title: result.album?.title || albumTitle.trim(),
        trackTitles: selectedTracks.map((track) => track.title),
      })
      setAlbumTitle('')
      setFeedback({ kind: 'success', text: 'Album created. It is listed below for this session.' })
    } catch (error) {
      setFeedback(errorFeedback(error, 'create an album'))
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="artist-card artist-album-card" id="albums" aria-labelledby="album-title-heading">
      <div className="artist-card-heading">
        <h2 id="album-title-heading"><span className="artist-heading-icon"><Icon name="album" /></span>Create Album</h2>
        <span className="artist-stage">Stage 02</span>
      </div>
      <p className="artist-card-intro">Arrange tracks uploaded during this visit into an album.</p>
      <Feedback value={feedback} onDismiss={() => setFeedback(null)} />

      <form className="artist-album-form" onSubmit={submit}>
        <label className="artist-field">
          <span>Album title</span>
          <input
            type="text"
            name="album-title"
            value={albumTitle}
            onChange={(event) => { setAlbumTitle(event.target.value); setFeedback(null) }}
            placeholder="Name this release"
            maxLength={120}
            required
          />
        </label>

        <div className="artist-track-selection">
          <div className="artist-selection-heading">
            <span>Tracks for this album</span>
            <small>{selectedCount} selected</small>
          </div>
          {tracks.length === 0 ? (
            <div className="artist-empty-tracks">
              <span className="artist-empty-record"><Icon name="record" /></span>
              <strong>No tracks in this visit yet</strong>
              <p>Upload a track above to add it to an album.</p>
            </div>
          ) : (
            <div className="artist-selection-list">
              {tracks.map((track, index) => (
                <label className={'artist-selection-row' + (track.id && selectedIds.has(track.id) ? ' is-selected' : '')} key={track.localId}>
                  <input
                    type="checkbox"
                    checked={Boolean(track.id && selectedIds.has(track.id))}
                    disabled={!track.id || pending}
                    onChange={() => track.id && onToggle(track.id)}
                  />
                  <span className="artist-sequence">{String(index + 1).padStart(2, '0')}</span>
                  <span className="artist-selection-copy"><strong>{track.title}</strong><small>{track.id ? 'Uploaded this visit' : 'Track ID unavailable from server'}</small></span>
                  <span className="artist-track-mark" aria-hidden="true"><Icon name="record" /></span>
                </label>
              ))}
            </div>
          )}
        </div>

        <p className="artist-session-note">Only tracks uploaded in this page session are available. The API cannot load an existing artist library.</p>
        <button className="artist-primary-button" type="submit" disabled={pending || !albumTitle.trim() || selectedCount === 0}>
          {pending ? 'Creating album…' : 'Create album'} <Icon name="arrow" />
        </button>
      </form>
    </section>
  )
}

function SessionInventory({ tracks, albums, onPlay, currentTrack, isPlaying }) {
  return (
    <section className="artist-inventory" aria-labelledby="inventory-title">
      <div className="artist-inventory-heading">
        <div><span className="artist-eyebrow">Current page session</span><h2 id="inventory-title">Your Staged Catalog</h2></div>
        <span className="artist-inventory-count">{tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} · {albums.length} {albums.length === 1 ? 'album' : 'albums'}</span>
      </div>
      <div className="artist-inventory-grid">
        <section className="artist-inventory-panel" aria-labelledby="inventory-tracks">
          <div className="artist-inventory-panel-heading"><h3 id="inventory-tracks"><Icon name="record" /> Uploaded tracks</h3><span>{tracks.length} in this visit</span></div>
          {tracks.length === 0 ? (
            <div className="artist-inventory-empty">
              <p>Nothing has been uploaded in this visit yet.</p>
              <span>After an upload succeeds, the track appears here and can be selected for an album.</span>
            </div>
          ) : (
            <ul className="artist-inventory-track-list">
              {tracks.map((track) => {
                const active = currentTrack?.localId === track.localId
                return (
                  <li className={'artist-inventory-track' + (active ? ' is-current' : '')} key={track.localId}>
                    <button
                      className="artist-track-play"
                      type="button"
                      disabled={!track.uri}
                      aria-label={track.uri ? (active && isPlaying ? 'Pause ' + track.title : 'Play ' + track.title) : 'Audio source unavailable'}
                      title={track.uri ? undefined : 'The upload response did not include an audio URL'}
                      onClick={() => onPlay(track)}
                    ><Icon name={active && isPlaying ? 'pause' : 'play'} /></button>
                    <span className="artist-track-copy"><strong>{track.title}</strong><small>{track.id ? 'Master track · uploaded this visit' : 'Uploaded · track ID not returned'}</small></span>
                    <span className="artist-track-state">{track.id ? 'Staged' : 'Unavailable for albums'}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="artist-inventory-panel artist-album-inventory" aria-labelledby="inventory-albums">
          <div className="artist-inventory-panel-heading"><h3 id="inventory-albums"><Icon name="album" /> Created albums</h3><span>{albums.length} in this visit</span></div>
          {albums.length === 0 ? (
            <div className="artist-inventory-empty">
              <p>No albums created in this visit yet.</p>
              <span>Album records are not loaded from the server on refresh.</span>
            </div>
          ) : (
            <div className="artist-created-albums">
              {albums.map((album) => (
                <article className="artist-created-album" key={album.localId}>
                  <div className="artist-album-art"><Icon name="record" /></div>
                  <div><strong>{album.title}</strong><span>{album.trackTitles.length} {album.trackTitles.length === 1 ? 'track' : 'tracks'} · Created this visit</span></div>
                  <ul>{album.trackTitles.map((title, index) => <li key={album.localId + '-' + index}>{title}</li>)}</ul>
                </article>
              ))}
            </div>
          )}
          <p className="artist-inventory-disclosure">The backend has no artist library listing endpoint. This view only includes confirmed actions from the current page session.</p>
        </section>
      </div>
    </section>
  )
}

function Player({ currentTrack, isPlaying, currentTime, duration, onToggle, onPrevious, onNext, onSeek, trackCount }) {
  const disabled = !currentTrack?.uri
  const percent = duration ? currentTime / duration * 100 : 0
  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
  }

  return (
    <aside className="artist-player" aria-label="Session audio player">
      <div className="artist-player-inner">
        <div className="artist-player-track">
          <span className="artist-player-art"><Icon name="record" /></span>
          <span className="artist-player-copy"><strong>{currentTrack?.title || 'Select a master to listen'}</strong><small>{currentTrack ? 'Uploaded this visit' : 'Your session track will appear here'}</small></span>
        </div>
        <div className="artist-player-controls">
          <div className="artist-transport">
            <button type="button" aria-label="Previous uploaded track" disabled={trackCount < 2} onClick={onPrevious}><Icon name="previous" /></button>
            <button className="artist-transport-play" type="button" aria-label={disabled ? 'No audio source available' : isPlaying ? 'Pause track' : 'Play track'} disabled={disabled} onClick={onToggle}><Icon name={isPlaying ? 'pause' : 'play'} /></button>
            <button type="button" aria-label="Next uploaded track" disabled={trackCount < 2} onClick={onNext}><Icon name="next" /></button>
          </div>
          <div className="artist-progress" style={{ '--artist-progress': percent + '%' }}>
            <span>{formatTime(currentTime)}</span>
            <input type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} disabled={disabled || !duration} aria-label="Seek through current track" onChange={(event) => onSeek(Number(event.target.value))} />
            <span>{formatTime(duration)}</span>
          </div>
        </div>
        <span className="artist-player-status">{disabled ? 'Archive' : 'Audio source ready'}</span>
      </div>
    </aside>
  )
}

export default function ArtistPage() {
  const audioRef = useRef(null)
  const [tracks, setTracks] = useState([])
  const [albums, setAlbums] = useState([])
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [albumTitle, setAlbumTitle] = useState('')
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  function addTrack(track) {
    const idValue = track.id || track._id || null
    const nextTrack = {
      localId: window.crypto?.randomUUID?.() || String(Date.now()) + '-' + Math.random(),
      id: idValue ? String(idValue) : null,
      title: track.title || 'Untitled master',
      uri: track.uri || null,
      artist: track.artist,
    }
    setTracks((current) => [...current, nextTrack])
  }

  function toggleSelected(id) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function playTrack(track) {
    setCurrentTrack(track)
    setCurrentTime(0)
    setDuration(0)
    const audio = audioRef.current
    if (!audio || !track.uri) return
    audio.pause()
    audio.src = track.uri
    audio.load()
    audio.play().catch(() => setIsPlaying(false))
  }

  function cycleTrack(direction) {
    const playable = tracks.filter((track) => track.uri)
    if (playable.length < 2) return
    const index = playable.findIndex((track) => track.localId === currentTrack?.localId)
    const nextIndex = index < 0 ? 0 : (index + direction + playable.length) % playable.length
    playTrack(playable[nextIndex])
  }

  function togglePlayback() {
    const audio = audioRef.current
    if (!audio || !currentTrack?.uri) return
    if (audio.paused) audio.play().catch(() => setIsPlaying(false))
    else audio.pause()
  }

  function addAlbum(album) {
    setAlbums((current) => [...current, {
      ...album,
      localId: window.crypto?.randomUUID?.() || String(Date.now()) + '-' + Math.random(),
    }])
    setSelectedIds(new Set())
  }

  return (
    <div className="artist-page">
      <ArtistSidebar trackCount={tracks.length} albumCount={albums.length} />
      <ArtistHeader />
      <main className="artist-main">
        <div className="artist-content">
          <section className="artist-welcome" aria-labelledby="artist-page-title">
            <div className="artist-welcome-copy">
              <span className="artist-eyebrow">Studio console &amp; catalog <i>•</i> Artist workspace</span>
              <h1 id="artist-page-title">Master Vault</h1>
              <p>A quiet staging ground for audio masters and albums built from tracks uploaded during this visit.</p>
            </div>
            <div className="artist-welcome-stats">
              <div><span>Artist actions</span><strong>Upload · Create album</strong></div>
              <div><span>This page session</span><strong>{tracks.length} tracks · {albums.length} albums</strong></div>
            </div>
          </section>

          <div className="artist-workflow">
            <UploadCard onUploaded={addTrack} />
            <AlbumCard
              tracks={tracks}
              selectedIds={selectedIds}
              onToggle={toggleSelected}
              albumTitle={albumTitle}
              setAlbumTitle={setAlbumTitle}
              onCreated={addAlbum}
            />
          </div>

          <SessionInventory tracks={tracks} albums={albums} onPlay={playTrack} currentTrack={currentTrack} isPlaying={isPlaying} />
        </div>
      </main>
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => { setIsPlaying(false); setCurrentTime(0) }}
        onError={() => setIsPlaying(false)}
      />
      <Player
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        trackCount={tracks.filter((track) => track.uri).length}
        onToggle={togglePlayback}
        onPrevious={() => cycleTrack(-1)}
        onNext={() => cycleTrack(1)}
        onSeek={(time) => {
          if (audioRef.current) {
            audioRef.current.currentTime = time
            setCurrentTime(time)
          }
        }}
      />
    </div>
  )
}
