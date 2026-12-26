import { lazy, Suspense, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';

const FeedPage = lazy(() => import('./pages/FeedPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const AppShell = lazy(() => import('./components/layout/AppShell'));

import NotificationSnackbar from './components/common/NotificationSnackbar';

function RouteFallback() {
  return <Box role="status" aria-label="Loading page" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><CircularProgress/></Box>;
}

function withRouteFallback(element) {
  return <Suspense fallback={<RouteFallback/>}>{element}</Suspense>;
}

export default function App() {
  const [notification, setNotification] = useState(null);
  const notify = (message, severity = 'success') => setNotification({ message, severity });

  return <><Routes>
    <Route element={withRouteFallback(<AppShell onNotify={notify}/>) }>
      <Route path="/" element={withRouteFallback(<FeedPage/>)} />
      <Route path="/profile/:userId" element={withRouteFallback(<ProfilePage/>)} />
      <Route path="/search" element={withRouteFallback(<SearchPage/>)} />
    </Route>
    <Route path="/login" element={withRouteFallback(<AuthPage/>)} />
    <Route path="/signup" element={withRouteFallback(<AuthPage/>)} />
    <Route path="*" element={<Navigate to="/" replace/>} />
  </Routes><NotificationSnackbar notification={notification} onClose={() => setNotification(null)} /></>;
}
