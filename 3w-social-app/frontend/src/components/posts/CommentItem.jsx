import { Box, Typography } from '@mui/material';
import UserAvatar from '../common/UserAvatar';
import { relativeTime } from '../../utils/format';

export default function CommentItem({ comment }) {
  return <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '12px', mb: '18px', minWidth: 0 }}>
    <UserAvatar username={comment.username} avatarUrl={comment.avatarUrl} size={36}/>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: '8px', rowGap: '2px' }}>
        <Typography component="span" variant="username" sx={{ overflowWrap: 'anywhere' }}>{comment.username}</Typography>
        <Typography component="time" variant="timestamp" color="text.secondary" dateTime={comment.createdAt}>{relativeTime(comment.createdAt)}</Typography>
      </Box>
      <Typography variant="postContent" sx={{ whiteSpace: 'pre-wrap', mt: '4px', overflowWrap: 'anywhere' }}>{comment.text}</Typography>
    </Box>
  </Box>;
}
