import { useState } from 'react';
import { AppBar, Toolbar, Button, Box, Container, IconButton, Menu, MenuItem, Divider } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import { DarkModeOutlined, LightModeOutlined, SearchOutlined } from '@mui/icons-material';
import UserAvatar from '../common/UserAvatar';
import BrandLogo from '../brand/BrandLogo';

export default function AppHeader() {
  const { user, logout } = useAuth();
  const { mode, toggle } = useThemeMode();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  const handleProfile = () => { setAnchor(null); if (user?._id) navigate(`/profile/${user._id}`); };
  const handleLogout = () => { setAnchor(null); logout(); navigate('/', { replace: true }); };

  return <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.default', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider', backgroundImage: 'none' }}>
    <Container maxWidth="md" disableGutters>
      <Toolbar sx={{ minHeight: { xs: '60px', sm: '64px' }, height: { xs: '60px', sm: '64px' }, px: { xs: '12px', sm: '16px' }, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <Box component={Link} to="/" aria-label="Circl home" sx={{ display: 'inline-flex', alignItems: 'center', color: 'inherit', textDecoration: 'none' }}><BrandLogo iconSize={34}/></Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', minWidth: 0 }}>
          <IconButton aria-label="Toggle theme" onClick={toggle} size="small" sx={{ width: 38, height: 38 }}>{mode === 'dark' ? <DarkModeOutlined fontSize="small"/> : <LightModeOutlined fontSize="small"/>}</IconButton>
          <IconButton aria-label="Open search" onClick={() => navigate('/search')} size="small" sx={{ width: 38, height: 38 }}><SearchOutlined fontSize="small"/></IconButton>
          {user ? <><IconButton aria-label="Open profile menu" onClick={(event) => setAnchor(event.currentTarget)} sx={{ p: 0, width: 38, height: 38 }}><UserAvatar username={user.username} avatarUrl={user.avatarUrl} size={38}/></IconButton><Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { mt: '6px', minWidth: 180, border: '1px solid', borderColor: 'divider' } } }}><MenuItem onClick={handleProfile}>View profile</MenuItem><MenuItem disabled sx={{ opacity: '1 !important', fontWeight: 800 }}>{user.username}</MenuItem><Divider/><MenuItem onClick={handleLogout}>Logout</MenuItem></Menu></> : <Button variant="outlined" size="small" onClick={() => navigate('/login')} sx={{ height: 38 }}>Login</Button>}
        </Box>
      </Toolbar>
    </Container>
  </AppBar>;
}
