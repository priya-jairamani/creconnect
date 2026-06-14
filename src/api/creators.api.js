import api from './client';

export const creatorsApi = {
  getProfile:       ()           => api.get('/creators/me'),
  updateProfile:    (data)       => api.patch('/creators/me', data),
  getStats:         ()           => api.get('/creators/me/stats'),
  getCollaborations: (params)    => api.get('/creators/me/collaborations', { params }),
  getOffers:        ()           => api.get('/creators/me/offers'),
  addPlatform:      (data)       => api.post('/creators/me/platforms', data),
  removePlatform:   (id)         => api.delete(`/creators/me/platforms/${id}`),
  getPublicProfile: (username)   => api.get(`/creators/${username}`),
};
