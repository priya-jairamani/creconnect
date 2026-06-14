import api from './client';

export const brandsApi = {
  getProfile:    ()        => api.get('/brands/me'),
  updateProfile: (data)    => api.patch('/brands/me', data),
  getStats:      ()        => api.get('/brands/me/stats'),
  getCampaigns:  (params)  => api.get('/brands/me/campaigns', { params }),
  listBrands:    (params)  => api.get('/brands/list', { params }),
};
