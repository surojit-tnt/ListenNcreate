import { apiRequest } from './apiClient.js'

export async function uploadMaster({ title, file, signal }) {
  const formData = new FormData()
  formData.append('title', title.trim())
  formData.append('music', file, file.name)

  const response = await apiRequest('/music/upload', {
    method: 'POST',
    body: formData,
    signal,
  })

  return {
    message: response?.msg || 'Master uploaded successfully.',
    track: response?.music || null,
  }
}

export async function createAlbum({ title, musicIds, signal }) {
  const response = await apiRequest('/music/album', {
    method: 'POST',
    body: { title: title.trim(), musicIds },
    signal,
  })

  return {
    message: response?.msg || 'Album created successfully.',
    album: response?.album || response?.music || null,
  }
}
