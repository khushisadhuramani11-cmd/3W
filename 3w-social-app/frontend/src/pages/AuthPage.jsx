import { useState } from 'react';
import { Box, Card, TextField, Button, Typography, IconButton, InputAdornment, Tabs, Tab, Alert, CircularProgress } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { authenticate } = useAuth();
  const [mode, setMode] = useState(location.pathname === '/signup' ? 'signup' : 'login');
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (mode === 'signup' && form.password !== form.confirmPassword) return setError('Passwords do not match');
    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/auth/signup' : '/auth/login';
      const payload = mode === 'signup' ? form : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      queryClient.removeQueries({ queryKey: ['posts'] });
      queryClient.removeQueries({ queryKey: ['comments'] });
      queryClient.removeQueries({ queryKey: ['likes'] });
      authenticate(data.data);
      await queryClient.invalidateQueries();
      navigate('/', { replace: true });
    } catch (err) { setError(apiError(err)); } finally { setLoading(false); }
  };

  const switchMode = (next) => {
    setMode(next);
    setError('');
    navigate(next === 'signup' ? '/signup' : '/login', { replace: true });
  };

  return <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', px: '16px', bgcolor: 'background.default' }}>
    <Card variant="outlined" sx={{ width: '100%', maxWidth: '430px', p: { xs: '20px', sm: '28px' }, borderRadius: '16px', borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Typography sx={{ fontSize: '24px', lineHeight: 1.2, fontWeight: 900, mb: '14px' }}>Social</Typography>
      <Tabs value={mode} onChange={(_, value) => switchMode(value)} variant="fullWidth" sx={{ mb: '16px' }}><Tab value="login" label="Login"/><Tab value="signup" label="Sign up"/></Tabs>
      {location.state?.protectedAction && <Alert severity="info" sx={{ mb: '14px' }}>Sign in to continue</Alert>}
      {error && <Alert severity="error" sx={{ mb: '14px' }}>{error}</Alert>}
      <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {mode === 'signup' && <TextField label="Username" name="username" value={form.username} onChange={change} required slotProps={{ htmlInput: { minLength: 3, maxLength: 30 } }}/>} 
        <TextField label="Email" name="email" type="email" value={form.email} onChange={change} required slotProps={{ htmlInput: { maxLength: 254 } }}/>
        <TextField label="Password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={change} required slotProps={{ htmlInput: { minLength: mode === 'signup' ? 8 : 1, maxLength: 72 }, input: { endAdornment: <InputAdornment position="end"><IconButton aria-label="Toggle password visibility" onClick={() => setShowPassword((visible) => !visible)} edge="end">{showPassword ? <VisibilityOff/> : <Visibility/>}</IconButton></InputAdornment> } }}/>
        {mode === 'signup' && <TextField label="Confirm password" name="confirmPassword" type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={change} required slotProps={{ htmlInput: { minLength: 8, maxLength: 72 } }}/>} 
        <Button type="submit" variant="contained" size="large" disabled={loading} sx={{ height: '46px', borderRadius: '10px' }}>{loading ? <CircularProgress size={22} color="inherit"/> : mode === 'signup' ? 'Create account' : 'Login'}</Button>
      </Box>
    </Card>
  </Box>;
}
