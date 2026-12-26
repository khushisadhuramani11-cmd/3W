import { useState } from 'react';
import { Box, Card, TextField, Button, Typography, IconButton, InputAdornment, Tabs, Tab, Alert, CircularProgress } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { authenticate } = useAuth();
  const [mode, setMode] = useState(location.state?.signup ? 'signup' : 'login');
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (mode === 'signup' && form.password !== form.confirmPassword) return setError('Passwords do not match');
    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/auth/signup' : '/auth/login';
      const payload = mode === 'signup' ? form : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      authenticate(data.data);
      navigate('/', { replace: true });
    } catch (err) { setError(apiError(err)); } finally { setLoading(false); }
  };

  return <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" px={2} bgcolor="background.default"><Card variant="outlined" sx={{ width: '100%', maxWidth: 430, p: { xs: 2.5, sm: 3.5 }, borderColor: 'divider', bgcolor: 'background.paper' }}><Typography variant="h5" fontWeight={900} mb={2}>Social</Typography><Tabs value={mode} onChange={(_, value) => { setMode(value); setError(''); }} variant="fullWidth" sx={{ mb: 2 }}><Tab value="login" label="Login"/><Tab value="signup" label="Sign up"/></Tabs>{location.state?.protectedAction && <Alert severity="info" sx={{ mb: 2 }}>Sign in to continue</Alert>}{error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}<Box component="form" onSubmit={submit} display="grid" gap={2}>{mode === 'signup' && <TextField label="Username" name="username" value={form.username} onChange={change} required inputProps={{ minLength: 3, maxLength: 30 }}/>}<TextField label="Email" name="email" type="email" value={form.email} onChange={change} required/><TextField label="Password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={change} required inputProps={{ minLength: mode === 'signup' ? 8 : 1 }} InputProps={{ endAdornment: <InputAdornment position="end"><IconButton aria-label="Toggle password visibility" onClick={() => setShowPassword((v) => !v)}>{showPassword ? <VisibilityOff/> : <Visibility/>}</IconButton></InputAdornment> }}/>{mode === 'signup' && <TextField label="Confirm password" name="confirmPassword" type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={change} required/>}<Button type="submit" variant="contained" size="large" disabled={loading}>{loading ? <CircularProgress size={24} color="inherit"/> : mode === 'signup' ? 'Create account' : 'Login'}</Button></Box></Card></Box>;
}
