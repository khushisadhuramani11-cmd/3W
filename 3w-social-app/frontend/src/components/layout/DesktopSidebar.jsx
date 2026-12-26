import { Box, Button, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Tooltip, Typography, useMediaQuery } from '@mui/material';
import { Add, ExploreOutlined, HomeOutlined, PersonOutlineOutlined, PeopleAltOutlined } from '@mui/icons-material';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';

export default function DesktopSidebar({ onCreate }) {
  const compact = useMediaQuery('(max-width:1279px)');
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const following = location.pathname === '/' && searchParams.get('feed') === 'following';
  const home = location.pathname === '/' && !following;

  const goFollowing = () => user ? navigate('/?feed=following') : navigate('/login', { state: { protectedAction: true } });
  const goProfile = () => user?._id ? navigate(`/profile/${user._id}`) : navigate('/login', { state: { protectedAction: true } });
  const items = [
    { label: 'Home', icon: <HomeOutlined/>, active: home, action: () => navigate('/') },
    { label: 'Explore', icon: <ExploreOutlined/>, active: location.pathname === '/search', action: () => navigate('/search') },
    { label: 'Following', icon: <PeopleAltOutlined/>, active: following, action: goFollowing },
    { label: 'My Profile', icon: <PersonOutlineOutlined/>, active: Boolean(user?._id && location.pathname === `/profile/${user._id}`), action: goProfile },
  ];

  return <Box component="nav" aria-label="Main navigation" sx={{ position: 'sticky', top: '84px', alignSelf: 'start', display: 'none', '@media (min-width: 768px)': { display: 'flex' }, flexDirection: 'column', minWidth: 0, py: '12px' }}>
    <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {items.map((item) => <ListItemButton key={item.label} selected={item.active} onClick={item.action} aria-label={item.label} sx={{ minHeight: '48px', px: compact ? '12px' : '14px', justifyContent: compact ? 'center' : 'flex-start', borderRadius: '12px', color: item.active ? 'primary.main' : 'text.secondary', '&.Mui-selected': { bgcolor: 'action.selected', color: 'primary.main', '&:hover': { bgcolor: 'action.selected' } }, '&:hover': { bgcolor: 'action.hover' } }}>
        <Tooltip title={compact ? item.label : ''} placement="right"><ListItemIcon sx={{ minWidth: compact ? 0 : '38px', color: 'inherit', justifyContent: 'center' }}>{item.icon}</ListItemIcon></Tooltip>
        {!compact && <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: item.active ? 700 : 600, fontSize: '14px' }}/>}
      </ListItemButton>)}
    </List>

    <Tooltip title={compact ? 'Create post' : ''} placement="right">
      {compact ? <IconButton aria-label="Create post" onClick={onCreate} color="primary" sx={{ width: 48, height: 48, mt: '14px', alignSelf: 'center', bgcolor: 'action.selected', borderRadius: '14px', '&:hover': { bgcolor: 'action.selected' } }}><Add/></IconButton> : <Button variant="contained" onClick={onCreate} startIcon={<Add/>} sx={{ mt: '14px', minHeight: '46px', borderRadius: '12px' }}>Create post</Button>}
    </Tooltip>

    {user && <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', mt: 'auto', pt: '24px', px: compact ? 0 : '8px', justifyContent: compact ? 'center' : 'flex-start' }}>
      <UserAvatar username={user.username} avatarUrl={user.avatarUrl} size={36}/>
      {!compact && <Box sx={{ minWidth: 0 }}><Typography variant="username" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.username}</Typography><Typography variant="timestamp" color="text.secondary">Your profile</Typography></Box>}
    </Box>}
  </Box>;
}
