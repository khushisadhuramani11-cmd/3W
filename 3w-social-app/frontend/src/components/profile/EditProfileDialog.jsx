import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, IconButton, Box, Typography, useMediaQuery, CircularProgress, Alert } from '@mui/material';
import { Close, PhotoCameraOutlined } from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';

export default function EditProfileDialog({ open, onClose, profile, userId, onNotify }) {
  const mobile = useMediaQuery('(max-width:600px)');
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuth();
  const avatarInput = useRef(null);
  const coverInput = useRef(null);
  const saveLock = useRef(false);
  const canEdit = Boolean(user?._id === userId && profile?.isOwnProfile);
  const [bio, setBio] = useState(profile?.user?.bio || '');
  const [avatar, setAvatar] = useState(null);
  const [cover, setCover] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(profile?.user?.avatarUrl || '');
  const [coverPreview, setCoverPreview] = useState(profile?.user?.coverImageUrl || '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!avatarPreview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  useEffect(() => {
    if (!coverPreview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!canEdit) throw new Error('You can only edit your own profile.');
      const form = new FormData();
      form.append('bio', bio);
      if (avatar) form.append('avatar', avatar);
      if (cover) form.append('cover', cover);
      return api.put(`/users/${userId}/profile`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: ({ data: response }) => {
      const updatedUser = response.data.user;
      queryClient.setQueryData(['profile', userId], (old) => old ? { ...old, user: { ...old.user, ...updatedUser } } : old);
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((post) => post.authorId === userId ? { ...post, authorAvatarUrl: updatedUser.avatarUrl || '' } : post) } })) } : old);
      queryClient.setQueriesData({ queryKey: ['search-posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((post) => post.authorId === userId ? { ...post, authorAvatarUrl: updatedUser.avatarUrl || '' } : post) } })) } : old);
      queryClient.setQueriesData({ queryKey: ['search-users'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, users: page.data.users.map((person) => person._id === userId ? { ...person, avatarUrl: updatedUser.avatarUrl || '', bio: updatedUser.bio || '' } : person) } })) } : old);
      queryClient.setQueriesData({ queryKey: ['discovery-people'] }, (old) => old ? old.map((post) => post.authorId === userId ? { ...post, authorAvatarUrl: updatedUser.avatarUrl || '' } : post) : old);
      updateUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['search-posts'] });
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
      queryClient.invalidateQueries({ queryKey: ['discovery-people'] });
      setError('');
      onNotify('Profile updated', 'success');
      onClose();
    },
    onError: (cause) => { const message = apiError(cause); setError(message); onNotify(message, 'error'); },
    onSettled: () => { saveLock.current = false; },
  });

  const selectFile = (event, type) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Only JPEG, PNG and WebP images are allowed.'); return onNotify('Only JPEG, PNG and WebP images are allowed', 'error'); }
    if (file.size > 5 * 1024 * 1024) { setError('Image size cannot exceed 5 MB.'); return onNotify('Image size cannot exceed 5 MB', 'error'); }
    setError('');
    const preview = URL.createObjectURL(file);
    if (type === 'avatar') { setAvatar(file); setAvatarPreview(preview); }
    else { setCover(file); setCoverPreview(preview); }
  };
  const save = () => {
    if (!canEdit || mutation.isPending || saveLock.current) return;
    saveLock.current = true;
    setError('');
    mutation.mutate();
  };

  return <Dialog open={open && canEdit} onClose={mutation.isPending ? undefined : onClose} fullScreen={mobile} fullWidth maxWidth="sm" aria-labelledby="edit-profile-title" slotProps={{ paper: { sx: { borderRadius: mobile ? 0 : '16px' } } }}>
    <DialogTitle id="edit-profile-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>Edit profile<IconButton aria-label="Close edit profile" onClick={onClose} disabled={mutation.isPending}><Close/></IconButton></DialogTitle>
    <DialogContent>
      {error && <Alert severity="error" role="alert" onClose={() => setError('')} sx={{ mb: '12px' }}>{error}</Alert>}
      <Box role={coverPreview ? 'img' : undefined} aria-label={coverPreview ? 'Cover image preview' : undefined} sx={{ height: { xs: '130px', sm: '150px' }, borderRadius: '10px', overflow: 'hidden', position: 'relative', bgcolor: 'action.hover', backgroundImage: coverPreview ? `linear-gradient(var(--circl-overlay), var(--circl-overlay)), url(${coverPreview})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <IconButton aria-label="Choose cover image" onClick={() => coverInput.current?.click()} disabled={mutation.isPending} sx={{ position: 'absolute', right: 10, bottom: 10, bgcolor: 'background.paper' }}><PhotoCameraOutlined/></IconButton>
      </Box>
      <input ref={coverInput} hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose cover image" onChange={(event) => selectFile(event, 'cover')}/>
      <Box sx={{ position: 'relative', width: '92px', height: '92px', mx: '18px', mt: '-46px', borderRadius: '50%', bgcolor: 'background.paper', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <UserAvatar username={profile?.user?.username} avatarUrl={avatarPreview} size={84}/>
        <IconButton aria-label="Choose profile image" onClick={() => avatarInput.current?.click()} disabled={mutation.isPending} sx={{ position: 'absolute', right: -4, bottom: -4, width: 34, height: 34, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}><PhotoCameraOutlined fontSize="small"/></IconButton>
      </Box>
      <input ref={avatarInput} hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile image" onChange={(event) => selectFile(event, 'avatar')}/>
      <Typography sx={{ mt: '14px', mb: '6px', fontWeight: 800 }}>Bio</Typography>
      <TextField fullWidth multiline minRows={3} maxRows={5} value={bio} disabled={mutation.isPending} onChange={(event) => { setBio(event.target.value.slice(0, 300)); setError(''); }} slotProps={{ htmlInput: { maxLength: 300, 'aria-label': 'Profile bio' } }} helperText={`${bio.length}/300`}/>
    </DialogContent>
    <DialogActions sx={{ px: '24px', pb: { xs: 'calc(18px + env(safe-area-inset-bottom))', sm: '18px' } }}><Button onClick={onClose} disabled={mutation.isPending}>Cancel</Button><Button variant="contained" onClick={save} disabled={!canEdit || mutation.isPending}>{mutation.isPending ? <><CircularProgress size={18} color="inherit" sx={{ mr: '8px' }}/>Saving…</> : 'Save changes'}</Button></DialogActions>
  </Dialog>;
}
