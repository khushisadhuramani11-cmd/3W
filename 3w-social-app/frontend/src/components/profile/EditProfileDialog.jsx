import { useRef, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, IconButton, Box, Typography, useMediaQuery, CircularProgress } from '@mui/material';
import { Close, PhotoCameraOutlined } from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiError } from '../../services/api';
import UserAvatar from '../common/UserAvatar';

export default function EditProfileDialog({ open, onClose, profile, userId, onNotify }) {
  const mobile = useMediaQuery('(max-width:600px)');
  const queryClient = useQueryClient();
  const avatarInput = useRef(null);
  const coverInput = useRef(null);
  const [bio, setBio] = useState(profile?.user?.bio || '');
  const [avatar, setAvatar] = useState(null);
  const [cover, setCover] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(profile?.user?.avatarUrl || '');
  const [coverPreview, setCoverPreview] = useState(profile?.user?.coverImageUrl || '');

  const mutation = useMutation({
    mutationFn: () => {
      const form = new FormData();
      form.append('bio', bio);
      if (avatar) form.append('avatar', avatar);
      if (cover) form.append('cover', cover);
      return api.put(`/users/${userId}/profile`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      onNotify('Profile updated', 'success');
      onClose();
    },
    onError: (error) => onNotify(apiError(error), 'error'),
  });

  const selectFile = (event, type) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return onNotify('Only JPEG, PNG and WebP images are allowed', 'error');
    if (file.size > 5 * 1024 * 1024) return onNotify('Image size cannot exceed 5 MB', 'error');
    const preview = URL.createObjectURL(file);
    if (type === 'avatar') { setAvatar(file); setAvatarPreview(preview); }
    else { setCover(file); setCoverPreview(preview); }
  };

  return <Dialog open={open} onClose={mutation.isPending ? undefined : onClose} fullScreen={mobile} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { borderRadius: mobile ? 0 : '16px' } } }}>
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>Edit profile<IconButton aria-label="Close edit profile" onClick={onClose} disabled={mutation.isPending}><Close/></IconButton></DialogTitle>
    <DialogContent>
      <Box sx={{ height: '150px', borderRadius: '12px', overflow: 'hidden', position: 'relative', bgcolor: 'action.hover', backgroundImage: coverPreview ? `url(${coverPreview})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <IconButton aria-label="Choose cover image" onClick={() => coverInput.current?.click()} sx={{ position: 'absolute', right: 10, bottom: 10, bgcolor: 'background.paper' }}><PhotoCameraOutlined/></IconButton>
      </Box>
      <input ref={coverInput} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectFile(event, 'cover')}/>
      <Box sx={{ position: 'relative', width: '92px', height: '92px', mx: '18px', mt: '-46px', borderRadius: '50%', bgcolor: 'background.paper', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <UserAvatar username={profile?.user?.username} avatarUrl={avatarPreview} size={84}/>
        <IconButton aria-label="Choose profile image" onClick={() => avatarInput.current?.click()} sx={{ position: 'absolute', right: -4, bottom: -4, width: 34, height: 34, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}><PhotoCameraOutlined fontSize="small"/></IconButton>
      </Box>
      <input ref={avatarInput} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectFile(event, 'avatar')}/>
      <Typography sx={{ mt: '14px', mb: '6px', fontWeight: 800 }}>Bio</Typography>
      <TextField fullWidth multiline minRows={3} maxRows={5} value={bio} onChange={(event) => setBio(event.target.value)} inputProps={{ maxLength: 300 }} helperText={`${bio.length}/300`}/>
    </DialogContent>
    <DialogActions sx={{ px: '24px', pb: '18px' }}><Button onClick={onClose} disabled={mutation.isPending}>Cancel</Button><Button variant="contained" onClick={() => mutation.mutate()} disabled={mutation.isPending}>{mutation.isPending ? <CircularProgress size={20} color="inherit"/> : 'Save'}</Button></DialogActions>
  </Dialog>;
}
