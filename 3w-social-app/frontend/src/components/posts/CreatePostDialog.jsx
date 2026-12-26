import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, IconButton, Box, Typography, LinearProgress, useMediaQuery } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';
import ImageUploader from './ImageUploader';

export default function CreatePostDialog({ open, onClose, onNotify }) {
  const { user } = useAuth();
  const mobile = useMediaQuery('(max-width:600px)');
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [progress, setProgress] = useState(0);
  const submitLock = useRef(false);
  const hasContent = Boolean(text.trim() || image);

  useEffect(() => {
    if (!preview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const reset = () => { setText(''); setImage(null); setPreview(''); setProgress(0); };
  const mutation = useMutation({
    mutationFn: async ({ postText, imageFile }) => {
      const form = new FormData();
      if (postText) form.append('text', postText);
      if (imageFile) form.append('image', imageFile);
      return api.post('/posts', form, { headers: { 'Content-Type': 'multipart/form-data' }, onUploadProgress: (event) => setProgress(event.total ? Math.round((event.loaded * 100) / event.total) : 0) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['profile-activity'] });
      queryClient.invalidateQueries({ queryKey: ['search-posts'] });
      queryClient.invalidateQueries({ queryKey: ['discovery-people'] });
      onNotify('Post published', 'success');
      onClose();
      reset();
    },
    onError: (error) => onNotify(apiError(error), 'error'),
    onSettled: () => { submitLock.current = false; },
  });

  const close = () => { if (!mutation.isPending) { onClose(); reset(); } };
  const publish = (event) => {
    event.preventDefault();
    if (!hasContent || mutation.isPending || submitLock.current) return;
    submitLock.current = true;
    setProgress(0);
    mutation.mutate({ postText: text.trim(), imageFile: image });
  };
  const selectImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return onNotify('Only JPEG, PNG and WebP images are allowed', 'error');
    if (file.size > 5 * 1024 * 1024) return onNotify('Image size cannot exceed 5 MB', 'error');
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };
  const removeImage = () => { setImage(null); setPreview(''); };

  return <Dialog open={open} onClose={close} fullScreen={mobile} fullWidth maxWidth="sm" aria-labelledby="create-post-title" slotProps={{ paper: { sx: { borderRadius: mobile ? 0 : '16px' } } }}>
    <DialogTitle id="create-post-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>Create post <IconButton aria-label="Close create post" onClick={close} disabled={mutation.isPending}><Close /></IconButton></DialogTitle>
    <Box component="form" onSubmit={publish} aria-busy={mutation.isPending}>
      {mutation.isPending && <Box role="status" aria-live="polite"><LinearProgress aria-label="Publishing post" variant="determinate" value={progress}/><Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: '24px', pt: '6px' }}>{image ? `Uploading image… ${progress}%` : 'Publishing post…'}</Typography></Box>}
      <DialogContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', mb: '16px' }}><UserAvatar username={user?.username} avatarUrl={user?.avatarUrl} size={44}/><Box sx={{ minWidth: 0 }}><Typography variant="username">{user?.username}</Typography><Typography variant="secondaryInfo" color="text.secondary">Publishing to Circl</Typography></Box></Box>
        <TextField fullWidth multiline minRows={5} maxRows={10} label="Post text" placeholder="What’s on your mind?" value={text} onChange={(event) => setText(event.target.value.slice(0, 2000))} slotProps={{ htmlInput: { maxLength: 2000, 'aria-label': 'Post text' } }} helperText={`${text.length}/2000`} variant="outlined" autoFocus sx={{ '& .MuiFormHelperText-root': { textAlign: 'right', mr: 0 } }}/>
        <Box sx={{ mt: '12px' }}><Typography variant="secondaryInfo" color="text.secondary" sx={{ mb: '4px' }}>Add a photo, or publish text only.</Typography><ImageUploader preview={preview} onSelect={selectImage} onRemove={removeImage} disabled={mutation.isPending}/></Box>
      </DialogContent>
      <DialogActions sx={{ px: { xs: '16px', sm: '24px' }, pb: { xs: 'calc(16px + env(safe-area-inset-bottom))', sm: '18px' }, pt: '8px' }}><Button onClick={close} disabled={mutation.isPending} sx={{ minHeight: '44px' }}>Cancel</Button><Button type="submit" variant="contained" disabled={mutation.isPending || !hasContent} sx={{ minWidth: '104px', minHeight: '44px' }}>{mutation.isPending ? 'Publishing…' : 'Publish'}</Button></DialogActions>
    </Box>
  </Dialog>;
}
