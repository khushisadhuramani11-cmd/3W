import { useState } from 'react';
import { Box, Card, IconButton, Typography, Button } from '@mui/material';
import { FavoriteBorder, Favorite, ChatBubbleOutlineOutlined } from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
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
  const isOwnPost = user?._id === post.authorId;

  const likeMutation = useMutation({
    mutationFn: () => post.likedByMe ? api.delete(`/posts/${post._id}/like`) : api.put(`/posts/${post._id}/like`),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueriesData({ queryKey: ['posts'] });
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((item) => item._id === post._id ? { ...item, likedByMe: !item.likedByMe, likesCount: item.likesCount + (item.likedByMe ? -1 : 1) } : item) } })) } : old);
      return { previous };
    },
    onError: (error, variables, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['likes', post._id] });
    },
  });

  const followMutation = useMutation({
    mutationFn: () => post.followingByMe ? api.delete(`/users/${post.authorId}/follow`) : api.put(`/users/${post.authorId}/follow`),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueriesData({ queryKey: ['posts'] });
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((item) => item.authorId === post.authorId ? { ...item, followingByMe: !item.followingByMe } : item) } })) } : old);
      return { previous };
    },
    onError: (error, variables, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });

  const handleLike = () => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    likeMutation.mutate();
  };

  const handleFollow = () => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    followMutation.mutate();
  };

  return <>
    <Card variant="outlined" sx={{ borderRadius: '16px', borderColor: 'divider', bgcolor: 'background.paper', px: { xs: '14px', sm: '16px' }, py: '14px', mb: '10px', boxShadow: 'none' }}>
      <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <Box role="button" tabIndex={0} aria-label={`View ${post.username}'s profile`} onClick={() => navigate(`/profile/${post.authorId}`)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') navigate(`/profile/${post.authorId}`); }} sx={{ cursor: 'pointer', borderRadius: '50%' }}>
          <UserAvatar username={post.username} avatarUrl={post.authorAvatarUrl} size={42}/>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography component="button" onClick={() => navigate(`/profile/${post.authorId}`)} sx={{ border: 0, p: 0, background: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '15px', lineHeight: 1.25, fontWeight: 900, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'text.primary' }}>{post.username}</Typography>
          <Typography sx={{ mt: '2px', fontSize: '12px', lineHeight: 1.2, color: 'text.secondary' }}>{relativeTime(post.createdAt)}</Typography>
        </Box>
        {!isOwnPost && <Button variant="outlined" size="small" onClick={handleFollow} disabled={followMutation.isPending} sx={{ height: '32px', minWidth: '82px', px: '10px', borderRadius: '16px', fontSize: '12px', flex: '0 0 auto' }}>{post.followingByMe ? 'Following' : 'Follow'}</Button>}
      </Box>
      {post.text && <Typography sx={{ mt: '12px', mb: post.imageUrl ? '10px' : 0, fontSize: '15px', lineHeight: 1.55, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>}
      {post.imageUrl && <Box component="img" src={post.imageUrl} alt="Post attachment" loading="lazy" sx={{ width: '100%', height: 'auto', maxHeight: '520px', objectFit: 'contain', borderRadius: '10px', display: 'block', mt: post.text ? 0 : '12px', bgcolor: 'action.hover' }}/>} 
      <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '18px', mt: '12px', pt: '8px', borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', height: '32px' }}>
          <IconButton aria-label={post.likedByMe ? 'Unlike post' : 'Like post'} onClick={handleLike} disabled={likeMutation.isPending} color={post.likedByMe ? 'error' : 'default'} sx={{ width: 32, height: 32 }}>{post.likedByMe ? <Favorite fontSize="small"/> : <FavoriteBorder fontSize="small"/>}</IconButton>
          <Typography component="button" aria-label="View users who liked this post" onClick={() => setLikesOpen(true)} sx={{ border: 0, background: 'none', p: 0, minWidth: '18px', color: 'text.primary', cursor: 'pointer', fontSize: '13px', fontWeight: 700 }}>{post.likesCount || 0}</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', height: '32px' }}><IconButton aria-label="Open comments" onClick={() => setCommentsOpen(true)} sx={{ width: 32, height: 32 }}><ChatBubbleOutlineOutlined fontSize="small"/></IconButton><Typography sx={{ minWidth: '18px', fontSize: '13px', fontWeight: 700 }}>{post.commentsCount || 0}</Typography></Box>
      </Box>
    </Card>
    <CommentDrawer open={commentsOpen} onClose={() => setCommentsOpen(false)} post={post} onNotify={onNotify}/>
    <LikesDialog open={likesOpen} onClose={() => setLikesOpen(false)} postId={post._id}/>
  </>;
}
