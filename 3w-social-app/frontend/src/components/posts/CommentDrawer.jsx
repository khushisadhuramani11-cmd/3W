import { useState } from 'react';
import { Drawer, Dialog, Box, Typography, Button, useMediaQuery, IconButton, Divider } from '@mui/material';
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
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['comments', post._id, commentLimit], queryFn: () => api.get(`/posts/${post._id}/comments`, { params: { limit: commentLimit } }).then((response) => response.data.data), enabled: open });

  const mutation = useMutation({
    mutationFn: () => api.post(`/posts/${post._id}/comments`, { text }),
    onMutate: async () => {
      if (!text.trim()) return {};
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      await queryClient.cancelQueries({ queryKey: ['comments', post._id] });
      const previousComments = queryClient.getQueryData(['comments', post._id, commentLimit]);
      const previousPosts = queryClient.getQueriesData({ queryKey: ['posts'] });
      const draft = text;
      queryClient.setQueryData(['comments', post._id, commentLimit], (old) => ({ ...(old || { comments: [], count: 0 }), comments: [{ _id: `optimistic-${Date.now()}`, username: user.username, text: draft, createdAt: new Date().toISOString() }, ...(old?.comments || [])], count: (old?.count || 0) + 1 }));
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((item) => item._id === post._id ? { ...item, commentsCount: (item.commentsCount || 0) + 1 } : item) } })) } : old);
      setText('');
      return { previousComments, previousPosts, draft };
    },
    onError: (error, variables, context) => {
      queryClient.setQueryData(['comments', post._id, commentLimit], context.previousComments);
      context?.previousPosts?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      setText(context?.draft || text);
      onNotify(apiError(error), 'error');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', post._id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const submit = (event) => {
    event.preventDefault();
    if (!user) { onClose(); return navigate('/login', { state: { protectedAction: true } }); }
    if (text.trim()) mutation.mutate();
  };

  const content = <Box sx={{ width: mobile ? '100%' : '420px', maxHeight: mobile ? '76vh' : '90vh', display: 'flex', flexDirection: 'column' }}>
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', px: '16px', pt: '12px', pb: '8px' }}><Box><Typography sx={{ fontWeight: 900 }}>Comments</Typography><Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>{data?.count ?? post.commentsCount ?? 0} comments</Typography></Box><IconButton aria-label="Close comments" onClick={onClose}><Close/></IconButton></Box>
    <Divider/>
    <Box sx={{ flex: 1, overflowY: 'auto', px: '16px', py: '12px' }}>
      {isLoading ? <Typography color="text.secondary">Loading comments…</Typography> : isError ? <Box><Typography color="error">Couldn’t load comments</Typography><Button size="small" onClick={() => refetch()}>Retry</Button></Box> : data?.comments?.length ? data.comments.map((comment) => <CommentItem key={comment._id} comment={comment}/>) : <Typography color="text.secondary" sx={{ py: '28px', textAlign: 'center' }}>No comments yet. Start the conversation.</Typography>}
      {data?.hasMore && <Box sx={{ textAlign: 'center', pb: '8px' }}><Button size="small" onClick={() => setCommentLimit((limit) => limit + 20)}>Load more</Button></Box>}
    </Box>
    <CommentInput value={text} onChange={(event) => setText(event.target.value)} onSubmit={submit} pending={mutation.isPending}/>
  </Box>;

  return mobile ? <Drawer anchor="bottom" open={open} onClose={onClose} slotProps={{ paper: { sx: { borderRadius: '18px 18px 0 0', bgcolor: 'background.paper' } } }}>{content}</Drawer> : <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>{content}</Dialog>;
}
