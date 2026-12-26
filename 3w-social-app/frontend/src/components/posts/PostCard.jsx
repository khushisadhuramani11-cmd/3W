import { useState } from 'react';
import { Box, Card, IconButton, Typography, Stack, Chip } from '@mui/material';
import { FavoriteBorder, Favorite, ChatBubbleOutlineOutlined, ShareOutlined, MoreHoriz } from '@mui/icons-material';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { api, apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import UserAvatar from '../common/UserAvatar';
import { relativeTime } from '../../utils/format';
import CommentDrawer from './CommentDrawer';
import LikesDialog from './LikesDialog';

export default function PostCard({ post, onNotify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);

  const likeMutation = useMutation({
    mutationFn: () => post.likedByMe ? api.delete(`/posts/${post._id}/like`) : api.put(`/posts/${post._id}/like`),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueriesData({ queryKey: ['posts'] });
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((item) => item._id === post._id ? { ...item, likedByMe: !item.likedByMe, likesCount: item.likesCount + (item.likedByMe ? -1 : 1) } : item) } })) } : old);
      return { previous };
    },
    onError: (error, vars, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });

  const handleLike = (event) => {
    event.stopPropagation();
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    likeMutation.mutate();
  };

  return <>
    <Card variant="outlined" sx={{ borderColor: 'divider', bgcolor: 'background.paper', borderRadius: 3, p: { xs: 1.75, sm: 2 }, mb: 2 }}>
      <Box display="flex" alignItems="flex-start" gap={1.25}>
        <UserAvatar username={post.username} />
        <Box flex={1} minWidth={0}>
          <Box display="flex" alignItems="center" gap={1}><Typography fontWeight={900} noWrap>{post.username}</Typography><Chip label="Member" size="small" variant="outlined" sx={{ height: 22, display: { xs: 'none', sm: 'inline-flex' } }}/></Box>
          <Typography variant="caption" color="text.secondary">{relativeTime(post.createdAt)}</Typography>
        </Box>
        <IconButton aria-label="Post options" size="small"><MoreHoriz /></IconButton>
      </Box>
      {post.text && <Typography sx={{ mt: 1.75, mb: post.imageUrl ? 1.5 : 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.65 }}>{post.text}</Typography>}
      {post.imageUrl && <Box component="img" src={post.imageUrl} alt="Post attachment" loading="lazy" sx={{ width: '100%', maxHeight: 520, objectFit: 'cover', borderRadius: 2.5, display: 'block', mt: post.text ? 0 : 1.5, bgcolor: 'action.hover' }} />}
      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 1.5, pt: 1 }}>
        <Stack direction="row" alignItems="center">
          <Box display="flex" alignItems="center">
            <IconButton aria-label={post.likedByMe ? 'Unlike post' : 'Like post'} onClick={handleLike} disabled={likeMutation.isPending} color={post.likedByMe ? 'error' : 'default'}>{post.likedByMe ? <Favorite /> : <FavoriteBorder />}</IconButton>
            <Typography component="button" onClick={() => setLikesOpen(true)} aria-label="View likes" sx={{ border: 0, background: 'none', color: 'text.primary', cursor: 'pointer', p: 0 }}>{post.likesCount || 0}</Typography>
          </Box>
          <Box display="flex" alignItems="center" ml={2}><IconButton aria-label="Open comments" onClick={() => setCommentsOpen(true)}><ChatBubbleOutlineOutlined /></IconButton><Typography>{post.commentsCount || 0}</Typography></Box>
          <IconButton aria-label="Share post" sx={{ ml: 'auto' }} onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); onNotify('Link copied', 'success'); } catch { onNotify('Unable to copy link', 'error'); } }}><ShareOutlined /></IconButton>
        </Stack>
      </Box>
    </Card>
    <CommentDrawer open={commentsOpen} onClose={() => setCommentsOpen(false)} post={post} onNotify={onNotify}/>
    <LikesDialog open={likesOpen} onClose={() => setLikesOpen(false)} postId={post._id}/>
  </>;
}
