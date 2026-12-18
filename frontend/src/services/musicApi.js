import { apiRequest } from './apiClient.js'

const artworkVariants = ['prairie', 'signal', 'cedar', 'amber', 'tape', 'chamber', 'meridian']

function displayArtist(artist) {
  if (artist && typeof artist === 'object') {
    return artist.username || artist.name || 'Independent Artist'
  }
  return 'Independent Artist'
}

function mapTrack(track, index) {
  return {
    id: String(track._id || track.id || `track-${index + 1}`),
    title: track.title || 'Untitled master',
    artist: displayArtist(track.artist),
    duration: track.duration || null,
    format: track.format || track.audioFormat || 'Master file',
    artwork: artworkVariants[index % artworkVariants.length],
    imageUrl: track.coverUrl || track.artworkUrl || track.imageUrl || null,
    uri: track.uri || track.url || null,
  }
}

function mapAlbum(album, index) {
  const trackCount = Array.isArray(album.musics) ? album.musics.length : null
  const details = album.details || (
    trackCount === null
      ? 'Archival release'
      : `${trackCount} ${trackCount === 1 ? 'track' : 'tracks'} · Archival release`
  )

  return {
    id: String(album._id || album.id || `album-${index + 1}`),
    title: album.title || 'Untitled release',
    artist: displayArtist(album.artist),
    details,
    artwork: artworkVariants[(index + 2) % artworkVariants.length],
    imageUrl: album.coverUrl || album.artworkUrl || album.imageUrl || null,
  }
}

export async function getListenerCatalog(signal) {
  const [musicResponse, albumResponse] = await Promise.all([
    apiRequest('/music', { signal }),
    apiRequest('/music/album', { signal }),
  ])

  const musicRows = Array.isArray(musicResponse?.musics) ? musicResponse.musics : []
  const albumRows = Array.isArray(albumResponse?.album) ? albumResponse.album : []

  return {
    tracks: musicRows.map(mapTrack),
    albums: albumRows.map(mapAlbum),
  }
}
