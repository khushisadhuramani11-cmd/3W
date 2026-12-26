import { useEffect, useState } from 'react';
import { Box, Button, ButtonBase, Card, Dialog, DialogContent, IconButton, Skeleton, Typography, useMediaQuery } from '@mui/material';
import { ChatBubbleOutlineOutlined, Close, Favorite, FavoriteBorder, ImageNotSupportedOutlined } from '@mui/icons-material';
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
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [imageLoading, setImageLoading] = useState(Boolean(post.imageUrl));
  const [imageFailed, setImageFailed] = useState(false);
  const [imageDimensions, setImageDimensions] = useState(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isOwnPost = user?._id === post.authorId;

  const postQueryKeys = [['posts'], ['search-posts'], ['profile-activity']];

  useEffect(() => {
    const createdAt = Date.parse(post.createdAt);
    const age = Date.now() - createdAt;
    if (!Number.isFinite(createdAt) || age < 0 || age >= 30000) return undefined;
    const startAnimation = window.setTimeout(() => setIsNewPost(true), 0);
    const finishAnimation = window.setTimeout(() => setIsNewPost(false), 450);
    return () => {
      window.clearTimeout(startAnimation);
      window.clearTimeout(finishAnimation);
    };
  }, [post._id, post.createdAt]);

  const likeMutation = useMutation({
    mutationFn: () => post.likedByMe ? api.delete(`/posts/${post._id}/like`) : api.put(`/posts/${post._id}/like`),
    onMutate: async () => {
      await Promise.all(postQueryKeys.map((queryKey) => queryClient.cancelQueries({ queryKey })));
      const previous = postQueryKeys.flatMap((queryKey) => queryClient.getQueriesData({ queryKey }));
      for (const queryKey of postQueryKeys) queryClient.setQueriesData({ queryKey }, (old) => old?.pages ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: (page.data?.posts || []).map((item) => item._id === post._id ? { ...item, likedByMe: !item.likedByMe, likesCount: Math.max(0, (item.likesCount || 0) + (item.likedByMe ? -1 : 1)) } : item) } })) } : old);
      return { previous };
    },
    onError: (error, variables, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify?.(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => {
      for (const queryKey of postQueryKeys) queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['likes', post._id] });
    },
  });

  const followMutation = useMutation({
    mutationFn: () => post.followingByMe ? api.delete(`/users/${post.authorId}/follow`) : api.put(`/users/${post.authorId}/follow`),
    onMutate: async () => {
      await Promise.all(postQueryKeys.map((queryKey) => queryClient.cancelQueries({ queryKey })));
      const previous = postQueryKeys.flatMap((queryKey) => queryClient.getQueriesData({ queryKey }));
      for (const queryKey of postQueryKeys) queryClient.setQueriesData({ queryKey }, (old) => old?.pages ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: (page.data?.posts || []).map((item) => item.authorId === post.authorId ? { ...item, followingByMe: !item.followingByMe } : item) } })) } : old);
      return { previous };
    },
    onError: (error, variables, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify?.(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => {
      for (const queryKey of postQueryKeys) queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['profile-list'] });
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
      queryClient.invalidateQueries({ queryKey: ['discovery-people'] });
    },
  });

  const handleLike = () => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    likeMutation.mutate();
  };

  const handleFollow = () => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    followMutation.mutate();
  };

  const followButtonSx = {
    height: '44px', minWidth: '82px', px: '10px', fontSize: '12px', flex: '0 0 auto',
    transition: 'color 140ms ease, background-color 140ms ease, border-color 140ms ease, transform 120ms ease',
    '&:active': { transform: 'scale(0.97)' },
    '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:active': { transform: 'none' } },
  };

  return <>
    <Card variant="outlined" sx={{ borderRadius: '14px', borderColor: 'divider', bgcolor: 'background.paper', px: { xs: '12px', sm: '16px' }, py: '12px', mb: '10px', boxShadow: 'none', ...(isNewPost ? { '@media (prefers-reduced-motion: no-preference)': { animation: 'circlPostEnter 240ms ease-out both', '@keyframes circlPostEnter': { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } } } } : {}) }}>
      <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <IconButton aria-label={`View ${post.username}'s profile`} onClick={() => navigate(`/profile/${post.authorId}`)} sx={{ p: 0, width: 42, height: 42, flex: '0 0 auto' }}>
          <UserAvatar username={post.username} avatarUrl={post.authorAvatarUrl} size={42}/>
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Typography component="button" variant="username" onClick={() => navigate(`/profile/${post.authorId}`)} sx={{ display: 'block', width: '100%', minWidth: 0, border: 0, p: 0, background: 'none', textAlign: 'left', cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'text.primary' }}>{post.username}</Typography>
          <Typography component="time" variant="timestamp" sx={{ mt: '2px', color: 'text.secondary' }}>{relativeTime(post.createdAt)}</Typography>
        </Box>
        {!isOwnPost && <Button variant="outlined" size="small" onClick={handleFollow} disabled={followMutation.isPending} sx={followButtonSx}>{post.followingByMe ? 'Following' : 'Follow'}</Button>}
      </Box>

      {post.text && <Typography variant="postContent" sx={{ mt: '10px', mb: post.imageUrl ? '8px' : 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>}

      {post.imageUrl && (imageFailed ? <Box role="img" aria-label="Post image unavailable" sx={{ minHeight: '96px', mt: post.text ? 0 : '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'text.secondary', border: '1px solid', borderColor: 'divider', borderRadius: '10px' }}><ImageNotSupportedOutlined fontSize="small"/><Typography variant="secondaryInfo">Image unavailable</Typography></Box> : <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minWidth: 0, minHeight: imageLoading ? '140px' : 0, mt: post.text ? 0 : '10px' }}>
        {imageLoading && <Skeleton animation={reduceMotion ? false : 'wave'} variant="rounded" sx={{ position: 'absolute', inset: 0, width: '100%', height: '140px', borderRadius: '10px' }}/>}
        <ButtonBase type="button" aria-label={`Enlarge image from ${post.username}`} onClick={() => setImagePreviewOpen(true)} sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', minWidth: 0, p: 0, borderRadius: '10px', cursor: 'zoom-in', overflow: 'hidden', '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: '2px' } }}>
          <Box component="img" src={post.imageUrl} alt={`Post by ${post.username}`} loading="lazy" onLoad={(event) => { setImageDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }); setImageLoading(false); }} onError={() => { setImageLoading(false); setImageFailed(true); }} sx={{ display: 'block', width: imageDimensions && imageDimensions.height / imageDimensions.width <= 1.08 ? '100%' : 'auto', height: 'auto', maxWidth: '100%', maxHeight: 'min(72vh, 520px)', objectFit: 'contain', borderRadius: '10px', opacity: imageLoading ? 0 : 1, transition: 'opacity 140ms ease', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }}/>
        </ButtonBase>
      </Box>)}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', mt: '10px', pt: '4px', borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', minWidth: 0 }}>
          <ButtonBase aria-label={post.likedByMe ? 'Unlike post' : 'Like post'} aria-pressed={Boolean(post.likedByMe)} onClick={handleLike} disabled={likeMutation.isPending} sx={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flex: '0 0 auto', minWidth: 0, minHeight: '44px', px: '8px', borderRadius: '10px',
            color: post.likedByMe ? 'error.main' : 'text.secondary', fontSize: '13px', fontWeight: 600,
            transition: 'color 150ms ease, background-color 150ms ease, transform 120ms ease',
            '&:hover': { bgcolor: 'action.hover' },
            '&:active': { transform: 'scale(0.97)' },
            '&.Mui-disabled': { color: 'text.disabled' },
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              '&:active': { transform: 'none' },
            },
          }}>
            {post.likedByMe ? <Favorite fontSize="small"/> : <FavoriteBorder fontSize="small"/>}<Box component="span">{post.likedByMe ? 'Liked' : 'Like'}</Box>
          </ButtonBase>
          <ButtonBase aria-label={`${post.likesCount || 0} likes. View who liked this post`} onClick={() => setLikesOpen(true)} sx={{ minWidth: '32px', minHeight: '44px', px: '4px', borderRadius: '10px', color: 'text.primary', fontSize: '13px', fontWeight: 700, '&:hover': { bgcolor: 'action.hover' } }}>{post.likesCount || 0}</ButtonBase>
        </Box>
        <ButtonBase aria-label={`Comment on post. ${post.commentsCount || 0} comments`} onClick={() => setCommentsOpen(true)} sx={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', minWidth: 0, minHeight: '44px', px: '4px', borderRadius: '10px',
          color: 'text.secondary', fontSize: '13px', fontWeight: 600,
          transition: 'color 150ms ease, background-color 150ms ease, transform 120ms ease',
          '&:hover': { color: 'primary.main', bgcolor: 'action.hover' },
          '&:active': { transform: 'scale(0.97)' },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '&:active': { transform: 'none' },
          },
        }}>
          <ChatBubbleOutlineOutlined fontSize="small"/><Box component="span">Comment</Box><Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{post.commentsCount || 0}</Box>
        </ButtonBase>
      </Box>
    </Card>
    <Dialog open={imagePreviewOpen} onClose={() => setImagePreviewOpen(false)} maxWidth="lg" aria-label={`Image from ${post.username}`} slotProps={{ paper: { sx: { position: 'relative', overflow: 'visible', bgcolor: 'transparent', border: 0, boxShadow: 'none' } } }}>
      <IconButton aria-label="Close image preview" onClick={() => setImagePreviewOpen(false)} sx={{ position: 'absolute', top: '-44px', right: 0, color: 'text.primary', bgcolor: 'background.paper', '&:hover': { bgcolor: 'action.hover' } }}><Close/></IconButton>
      <DialogContent sx={{ p: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><Box component="img" src={post.imageUrl} alt={`Full-size post by ${post.username}`} sx={{ display: 'block', maxWidth: '90vw', maxHeight: '88vh', width: 'auto', height: 'auto', objectFit: 'contain', borderRadius: '10px' }}/></DialogContent>
    </Dialog>
    <CommentDrawer open={commentsOpen} onClose={() => setCommentsOpen(false)} post={post} onNotify={onNotify}/>
    <LikesDialog open={likesOpen} onClose={() => setLikesOpen(false)} postId={post._id}/>
  </>;
}
