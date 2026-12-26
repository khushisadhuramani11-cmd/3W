import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';
import UserAvatar from '../common/UserAvatar';

export default function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <AppBar position="sticky" elevation={0} color="transparent" sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
    <Container maxWidth="md">
      <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, justifyContent: 'space-between' }}>
        <Typography variant="h5" component="h1" fontWeight={900}>Social</Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <ThemeToggle />
          {user ? <><UserAvatar username={user.username} size={38} /><Button size="small" onClick={logout} sx={{ color: 'text.secondary' }}>Logout</Button></> : <Button variant="outlined" onClick={() => navigate('/login')}>Login</Button>}
        </Box>
      </Toolbar>
    </Container>
  </AppBar>;
}
