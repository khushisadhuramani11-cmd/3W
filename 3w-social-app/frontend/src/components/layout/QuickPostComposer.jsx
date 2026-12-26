import { Box, Button, ButtonBase, IconButton, Typography } from '@mui/material';
import { PhotoCameraOutlined } from '@mui/icons-material';
import UserAvatar from '../common/UserAvatar';

export default function QuickPostComposer({ user, onOpen }) {
  return <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: '8px', sm: '12px' }, p: { xs: '8px', sm: '14px' }, mb: '14px', border: '1px solid', borderColor: 'divider', borderRadius: '14px', bgcolor: 'background.paper' }}>
    <UserAvatar username={user?.username || 'guest'} avatarUrl={user?.avatarUrl} size={38}/>
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'row', alignItems: 'center', gap: { xs: '4px', sm: '8px' } }}>
      <ButtonBase type="button" onClick={onOpen} sx={{
        display: 'flex', justifyContent: 'flex-start', minWidth: 0, flex: 1, minHeight: '44px', px: '12px', textAlign: 'left',
        color: 'text.secondary', bgcolor: 'background.elevated', border: '1px solid', borderColor: 'divider', borderRadius: '10px', cursor: 'pointer',
        transition: 'border-color 140ms ease, background-color 140ms ease, transform 120ms ease',
        '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
        '&:active': { transform: 'scale(0.99)' },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          '&:active': { transform: 'none' },
        },
      }}>
        <Typography component="span" variant="secondaryInfo" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>What&apos;s on your mind?</Typography>
      </ButtonBase>
      <IconButton aria-label="Add a photo to your post" title="Add a photo" onClick={onOpen} sx={{ display: { xs: 'inline-flex', sm: 'none' }, width: 44, height: 44, flex: '0 0 auto', color: 'primary.main' }}><PhotoCameraOutlined/></IconButton>
      <Button onClick={onOpen} startIcon={<PhotoCameraOutlined/>} sx={{ display: { xs: 'none', sm: 'inline-flex' }, minHeight: '44px', flex: '0 0 auto', color: 'text.secondary' }}>Photo</Button>
    </Box>
  </Box>;
}
