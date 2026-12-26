import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import FeedPage from './pages/FeedPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import SearchPage from './pages/SearchPage';
import NotificationSnackbar from './components/common/NotificationSnackbar';

export default function App() {
  const [notification, setNotification] = useState(null);
  const notify = (message, severity = 'success') => setNotification({ message, severity });

  return <><Routes>
    <Route path="/" element={<FeedPage onNotify={notify}/>} />
    <Route path="/login" element={<AuthPage/>}/>
    <Route path="/signup" element={<AuthPage/>}/>
    <Route path="/profile/:userId" element={<ProfilePage onNotify={notify}/>}/>
    <Route path="/search" element={<SearchPage onNotify={notify}/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes><NotificationSnackbar notification={notification} onClose={() => setNotification(null)} /></>;
}
