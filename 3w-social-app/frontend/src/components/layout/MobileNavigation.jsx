import { Box, IconButton, Typography } from '@mui/material';
import { Add, ExploreOutlined, HomeOutlined, PeopleAltOutlined, PersonOutlineOutlined } from '@mui/icons-material';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function MobileNavigation({ onCreate }) {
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
    { label: 'Create', icon: <Add/>, active: false, action: onCreate, create: true },
    { label: 'Following', icon: <PeopleAltOutlined/>, active: following, action: goFollowing },
    { label: 'Profile', icon: <PersonOutlineOutlined/>, active: Boolean(user?._id && location.pathname === `/profile/${user._id}`), action: goProfile },
  ];

  return <Box component="nav" aria-label="Mobile navigation" sx={{ position: 'fixed', zIndex: 1200, insetInline: 0, bottom: 0, display: 'grid', '@media (min-width: 768px)': { display: 'none' }, gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', height: 'calc(62px + env(safe-area-inset-bottom))', minHeight: 'calc(62px + env(safe-area-inset-bottom))', pb: 'env(safe-area-inset-bottom)', bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
    {items.map((item) => <Box key={item.label} component="button" type="button" aria-label={item.label} aria-current={item.active ? 'page' : undefined} onClick={item.action} sx={{ appearance: 'none', border: 0, bgcolor: 'transparent', color: item.active ? 'primary.main' : 'text.secondary', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px', minWidth: 0, p: '4px', cursor: 'pointer' }}>
      <IconButton component="span" disableRipple sx={{ width: item.create ? 36 : 32, height: item.create ? 36 : 32, bgcolor: item.create ? 'primary.main' : 'transparent', color: item.create ? 'primary.contrastText' : 'inherit', borderRadius: item.create ? '12px' : '50%', '&:hover': { bgcolor: item.create ? 'primary.dark' : 'action.hover' } }}>{item.icon}</IconButton>
      <Typography component="span" sx={{ fontSize: '10px', lineHeight: 1.2, fontWeight: item.active ? 700 : 500 }}>{item.label}</Typography>
    </Box>)}
  </Box>;
}
