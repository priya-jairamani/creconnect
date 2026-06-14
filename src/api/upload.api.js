import api from './client';

export const uploadApi = {
  avatar:     (file)                   => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/upload/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  campaignAsset: (campaignId, file)    => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/upload/campaign/${campaignId}/asset`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  chatAttachment: (conversationId, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/upload/chat/${conversationId}/attachment`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};
