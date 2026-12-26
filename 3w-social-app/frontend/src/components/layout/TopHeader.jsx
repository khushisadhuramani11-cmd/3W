import { useState } from 'react';
import { AppBar, Box, Button, Container, Divider, IconButton, Menu, MenuItem, Toolbar } from '@mui/material';
import { DarkModeOutlined, LightModeOutlined, SearchOutlined } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import UserAvatar from '../common/UserAvatar';
import BrandLogo from '../brand/BrandLogo';

export default function TopHeader() {
  const { user, logout } = useAuth();
  const { mode, toggle } = useThemeMode();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  const goToProfile = () => {
    setAnchor(null);
    if (user?._id) navigate(`/profile/${user._id}`);
  };
  const handleLogout = () => {
    setAnchor(null);
    logout();
    navigate('/', { replace: true });
  };

  return <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'background.default', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider', backgroundImage: 'none', zIndex: 1200 }}>
    <Container maxWidth={false} disableGutters sx={{ maxWidth: '1240px', px: { xs: '12px', sm: '20px' } }}>
      <Toolbar disableGutters sx={{ minHeight: { xs: '60px', sm: '64px' }, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <Box component={Link} to="/" aria-label="Circl home" sx={{ display: 'inline-flex', alignItems: 'center', color: 'inherit', textDecoration: 'none', flex: '0 0 auto' }}><BrandLogo iconSize={34}/></Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: '4px', sm: '8px' } }}>
          <Button variant="outlined" onClick={() => navigate('/search')} startIcon={<SearchOutlined/>} sx={{ display: { xs: 'none', sm: 'inline-flex' }, height: '38px', minWidth: '160px', justifyContent: 'flex-start', color: 'text.secondary', borderColor: 'divider', fontWeight: 400 }}>Search Circl</Button>
          <IconButton aria-label="Open search" onClick={() => navigate('/search')} sx={{ display: { xs: 'inline-flex', sm: 'none' }, width: 38, height: 38 }}><SearchOutlined fontSize="small"/></IconButton>
          <IconButton aria-label="Toggle theme" onClick={toggle} sx={{ width: 38, height: 38 }}>{mode === 'dark' ? <DarkModeOutlined fontSize="small"/> : <LightModeOutlined fontSize="small"/>}</IconButton>
          {user ? <>
            <IconButton aria-label="Open account menu" onClick={(event) => setAnchor(event.currentTarget)} sx={{ p: 0, width: 38, height: 38 }}><UserAvatar username={user.username} avatarUrl={user.avatarUrl} size={36}/></IconButton>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { mt: '6px', minWidth: 180, border: '1px solid', borderColor: 'divider' } } }}>
              <MenuItem disabled sx={{ opacity: '1 !important', fontWeight: 700 }}>{user.username}</MenuItem>
              <MenuItem onClick={goToProfile}>View profile</MenuItem>
              <Divider/>
              <MenuItem onClick={handleLogout}>Log out</MenuItem>
            </Menu>
          </> : <Button variant="outlined" size="small" onClick={() => navigate('/login')} sx={{ height: 38 }}>Log in</Button>}
        </Box>
      </Toolbar>
    </Container>
  </AppBar>;
}
