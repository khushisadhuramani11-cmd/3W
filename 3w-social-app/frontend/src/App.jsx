import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import FeedPage from './pages/FeedPage';
import AuthPage from './pages/AuthPage';
import NotificationSnackbar from './components/common/NotificationSnackbar';

export default function App() {
  const [notification, setNotification] = useState(null);
  const notify = (message, severity = 'success') => setNotification({ message, severity });

  return (
    <>
      <Routes>
        <Route path="/" element={<FeedPage onNotify={notify}/>} />
        <Route path="/login" element={<AuthPage/>} />
        <Route path="/signup" element={<AuthPage/>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NotificationSnackbar notification={notification} onClose={() => setNotification(null)} />
    </>
  );
}
