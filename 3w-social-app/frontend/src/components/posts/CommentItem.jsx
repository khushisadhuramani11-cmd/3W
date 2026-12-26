import { Box, Typography } from '@mui/material';
import UserAvatar from '../common/UserAvatar';
import { relativeTime } from '../../utils/format';

export default function CommentItem({ comment }) {
  return <Box display="flex" gap={1.25} mb={2}><UserAvatar username={comment.username} size={36}/><Box minWidth={0}><Typography component="span" fontWeight={800} mr={1}>{comment.username}</Typography><Typography component="span" variant="caption" color="text.secondary">{relativeTime(comment.createdAt)}</Typography><Typography sx={{ whiteSpace: 'pre-wrap', mt: 0.25, overflowWrap: 'anywhere' }}>{comment.text}</Typography></Box></Box>;
}
