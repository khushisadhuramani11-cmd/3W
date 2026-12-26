import { useRef, useState } from 'react';
import { Drawer, Dialog, Box, Typography, Button, useMediaQuery, IconButton, Divider, CircularProgress } from '@mui/material';
import { Close } from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import CommentItem from './CommentItem';
import CommentInput from './CommentInput';

export default function CommentDrawer({ open, onClose, post, onNotify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const mobile = useMediaQuery('(max-width:600px)');
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [commentLimit, setCommentLimit] = useState(20);
  const submitLock = useRef(false);
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['comments', post._id, commentLimit], queryFn: () => api.get(`/posts/${post._id}/comments`, { params: { limit: commentLimit } }).then((response) => response.data.data), enabled: open });

  const mutation = useMutation({
    mutationFn: ({ draft }) => api.post(`/posts/${post._id}/comments`, { text: draft.trim() }),
    onMutate: async ({ draft }) => {
      const postQueryKeys = [['posts'], ['search-posts'], ['profile-activity']];
      await Promise.all([
        ...postQueryKeys.map((queryKey) => queryClient.cancelQueries({ queryKey })),
        queryClient.cancelQueries({ queryKey: ['comments', post._id] }),
      ]);
      const previousComments = queryClient.getQueryData(['comments', post._id, commentLimit]);
      const previousPosts = postQueryKeys.flatMap((queryKey) => queryClient.getQueriesData({ queryKey }));
      const optimisticId = `optimistic-${Date.now()}`;
      const optimisticComment = { _id: optimisticId, userId: user?._id, username: user?.username || '', avatarUrl: user?.avatarUrl || '', text: draft.trim(), createdAt: new Date().toISOString() };
      queryClient.setQueryData(['comments', post._id, commentLimit], (old) => ({ ...(old || {}), comments: [optimisticComment, ...(old?.comments || [])], count: (old?.count ?? post.commentsCount ?? 0) + 1 }));
      const incrementPostCounts = (old) => old?.pages ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: (page.data?.posts || []).map((item) => item._id === post._id ? { ...item, commentsCount: (item.commentsCount || 0) + 1 } : item) } })) } : old;
      for (const queryKey of postQueryKeys) {
        queryClient.setQueriesData({ queryKey }, incrementPostCounts);
      }
      setText('');
      return { previousComments, previousPosts, postQueryKeys, draft, optimisticId };
    },
    onError: (error, variables, context) => {
      if (context) queryClient.setQueryData(['comments', post._id, commentLimit], context.previousComments);
      context?.previousPosts?.forEach(([key, cachedData]) => queryClient.setQueryData(key, cachedData));
      setText(context?.draft || text);
      onNotify(apiError(error), 'error');
      queryClient.invalidateQueries({ queryKey: ['comments', post._id] });
      for (const queryKey of context?.postQueryKeys || [['posts'], ['search-posts'], ['profile-activity']]) queryClient.invalidateQueries({ queryKey });
    },
    onSuccess: (response, variables, context) => {
      const { comment, commentsCount } = response.data.data;
      queryClient.setQueryData(['comments', post._id, commentLimit], (old) => ({
        ...(old || {}),
        comments: [comment, ...(old?.comments || []).filter((item) => item._id !== context?.optimisticId && item._id !== comment._id)],
        count: commentsCount,
      }));
      const postQueryKeys = context?.postQueryKeys || [['posts'], ['search-posts'], ['profile-activity']];
      const updatePostCounts = (old) => old?.pages ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: (page.data?.posts || []).map((item) => item._id === post._id ? { ...item, commentsCount } : item) } })) } : old;
      for (const queryKey of postQueryKeys) queryClient.setQueriesData({ queryKey }, updatePostCounts);
      queryClient.invalidateQueries({ queryKey: ['comments', post._id] });
      for (const queryKey of postQueryKeys) queryClient.invalidateQueries({ queryKey });
    },
    onSettled: () => { submitLock.current = false; },
  });

  const submit = (event) => {
    event.preventDefault();
    if (!user || !text.trim() || mutation.isPending || submitLock.current) return;
    submitLock.current = true;
    mutation.mutate({ draft: text });
  };

  const goToLogin = () => { onClose(); navigate('/login', { state: { protectedAction: true } }); };
  const content = <Box sx={{ width: '100%', minWidth: 0, height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', px: '16px', pt: '12px', pb: '8px' }}><Box><Typography id="comments-dialog-title" component="h2" variant="sectionHeading">Comments</Typography><Typography aria-live="polite" variant="timestamp" color="text.secondary">{data?.count ?? post.commentsCount ?? 0} comments</Typography></Box><IconButton aria-label="Close comments" onClick={onClose}><Close/></IconButton></Box>
    <Divider/>
    <Box component="section" aria-label="Comment list" aria-live="polite" sx={{ flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', px: '16px', py: '12px' }}>
      {isLoading ? <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', py: '28px' }}><CircularProgress size={20} aria-label="Loading comments"/><Typography color="text.secondary">Loading comments…</Typography></Box> : isError ? <Box role="alert" sx={{ textAlign: 'center', py: '28px' }}><Typography color="error">Couldn’t load comments.</Typography><Button size="small" onClick={() => refetch()}>Try again</Button></Box> : data?.comments?.length ? data.comments.map((comment) => <CommentItem key={comment._id} comment={comment}/>) : <Typography color="text.secondary" sx={{ py: '28px', textAlign: 'center' }}>No comments yet. Start the conversation.</Typography>}
      {data?.hasMore && <Box sx={{ textAlign: 'center', pb: '8px' }}><Button size="small" onClick={() => setCommentLimit((limit) => limit + 20)}>Load more</Button></Box>}
    </Box>
    <CommentInput value={text} onChange={(event) => setText(event.target.value.slice(0, 500))} onSubmit={submit} pending={mutation.isPending} disabled={!user} onLogin={goToLogin}/>
  </Box>;

  return mobile ? <Drawer anchor="bottom" open={open} onClose={onClose} aria-labelledby="comments-dialog-title" slotProps={{ paper: { sx: { width: '100%', height: 'min(76dvh, 720px)', maxHeight: 'calc(100dvh - env(safe-area-inset-top))', display: 'flex', borderRadius: '16px 16px 0 0', bgcolor: 'background.paper', overflow: 'hidden' } } }}>{content}</Drawer> : <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="comments-dialog-title" slotProps={{ paper: { sx: { height: 'min(640px, calc(100dvh - 64px))', overflow: 'hidden' } } }}>{content}</Dialog>;
}
