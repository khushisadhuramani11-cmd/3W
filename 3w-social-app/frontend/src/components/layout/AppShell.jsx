import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import CreatePostDialog from '../posts/CreatePostDialog';
import DesktopSidebar from './DesktopSidebar';
import DiscoveryPanel from './DiscoveryPanel';
import MobileNavigation from './MobileNavigation';
import TopHeader from './TopHeader';

export default function AppShell({ onNotify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const openCreate = () => user ? setCreateOpen(true) : navigate('/login', { state: { protectedAction: true } });

  return <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
    <TopHeader/>
    <Box sx={{ width: '100%', maxWidth: '1240px', mx: 'auto', px: { xs: 0, sm: '16px' }, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', columnGap: '20px', justifyContent: 'center', alignItems: 'start', '@media (min-width: 768px) and (max-width: 1279px)': { gridTemplateColumns: '72px minmax(0, 680px)' }, '@media (min-width: 1280px)': { gridTemplateColumns: '220px minmax(0, 660px) 270px', columnGap: '24px' } }}>
      <DesktopSidebar onCreate={openCreate}/>
      <Box component="main" sx={{ minWidth: 0, width: '100%', pb: 'calc(92px + env(safe-area-inset-bottom))', '@media (min-width: 768px)': { pb: '32px' } }}>
        <Outlet context={{ openCreate, onNotify }}/>
      </Box>
      <DiscoveryPanel onNotify={onNotify}/>
    </Box>
    <MobileNavigation onCreate={openCreate}/>
    <CreatePostDialog open={createOpen} onClose={() => setCreateOpen(false)} onNotify={onNotify}/>
  </Box>;
}
