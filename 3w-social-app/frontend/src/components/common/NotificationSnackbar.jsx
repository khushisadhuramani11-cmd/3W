import { Alert, Snackbar } from '@mui/material';

export default function NotificationSnackbar({ notification, onClose }) {
  return <Snackbar open={!!notification} autoHideDuration={4000} onClose={onClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={notification?.severity || 'success'} variant="filled" onClose={onClose} sx={{ width: '100%' }}>{notification?.message}</Alert></Snackbar>;
}
