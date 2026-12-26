import { useEffect, useState } from 'react';
import { Box, Container, IconButton, TextField, Tabs, Tab, Button, Typography, InputAdornment, List, ListItem, ListItemAvatar, ListItemText } from '@mui/material';
import { ArrowBack, Clear, SearchOutlined } from '@mui/icons-material';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import UserAvatar from '../components/common/UserAvatar';
import PostCard from '../components/posts/PostCard';
import { EmptyState, ErrorState, LoadingSkeleton, LoadMore } from '../components/common/States';

export default function SearchPage({ onNotify }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('people');

  useEffect(() => {
    const timeout = window.setTimeout(() => setQuery(input.trim()), 350);
    return () => window.clearTimeout(timeout);
  }, [input]);

  const people = useInfiniteQuery({
    queryKey: ['search-users', query, user?._id || 'anonymous'],
    queryFn: ({ pageParam }) => api.get('/search/users', { params: { q: query, limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } }).then((response) => response.data),
    initialPageParam: null,
    enabled: tab === 'people' && query.length > 0,
    getNextPageParam: (lastPage) => lastPage.data?.hasMore ? lastPage.data.nextCursor : undefined,
  });

  const posts = useInfiniteQuery({
    queryKey: ['search-posts', query, user?._id || 'anonymous'],
    queryFn: ({ pageParam }) => api.get('/search/posts', { params: { q: query, limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } }).then((response) => response.data),
    initialPageParam: null,
    enabled: tab === 'posts' && query.length > 0,
    getNextPageParam: (lastPage) => lastPage.data?.hasMore ? lastPage.data.nextCursor : undefined,
  });

  const peopleMutation = useMutation({
    mutationFn: ({ person, following }) => following ? api.delete(`/users/${person._id}/follow`) : api.put(`/users/${person._id}/follow`),
    onMutate: async ({ person, following }) => {
      await queryClient.cancelQueries({ queryKey: ['search-users'] });
      const previous = queryClient.getQueriesData({ queryKey: ['search-users'] });
      queryClient.setQueriesData({ queryKey: ['search-users'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, users: page.data.users.map((item) => item._id === person._id ? { ...item, following: !following } : item) } })) } : old);
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((item) => item.authorId === person._id ? { ...item, followingByMe: !following } : item) } })) } : old);
      return { previous };
    },
    onError: (error, variables, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const handleFollow = (person) => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    peopleMutation.mutate({ person, following: person.following });
  };

  const peopleResults = people.data?.pages.flatMap((page) => page.data?.users || []) || [];
  const postResults = posts.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  return <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
    <Box sx={{ position: 'sticky', top: 0, zIndex: 1100, height: { xs: '60px', sm: '64px' }, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
      <Container maxWidth="md" disableGutters sx={{ height: '100%' }}>
        <Box sx={{ height: '100%', px: '10px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          <IconButton aria-label="Back" onClick={() => navigate(-1)}><ArrowBack/></IconButton>
          <TextField fullWidth autoFocus placeholder="Search Social" value={input} onChange={(event) => setInput(event.target.value)} size="small" slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small"/></InputAdornment>, endAdornment: input ? <InputAdornment position="end"><IconButton aria-label="Clear search" onClick={() => { setInput(''); setQuery(''); }} size="small"><Clear fontSize="small"/></IconButton></InputAdornment> : null }, htmlInput: { maxLength: 100, 'aria-label': 'Search Social' } }} sx={{ '& .MuiOutlinedInput-root': { height: '40px', borderRadius: '20px' } }}/>
        </Box>
      </Container>
    </Box>

    <Container maxWidth="md" disableGutters sx={{ maxWidth: { xs: '100%', md: '760px' } }}>
      <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth" sx={{ borderBottom: '1px solid', borderColor: 'divider' }}><Tab value="people" label="People"/><Tab value="posts" label="Posts"/></Tabs>
      <Box sx={{ px: { xs: '10px', sm: '12px' }, pt: '12px' }}>
        {!query ? <Box sx={{ textAlign: 'center', py: '64px', color: 'text.secondary' }}><SearchOutlined sx={{ fontSize: '32px', mb: '8px' }}/><Typography>Search for people or posts</Typography></Box> : tab === 'people' ? <>
          {people.isLoading ? <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>{[0, 1, 2].map((item) => <LoadingSkeleton key={item}/>)}</Box> : people.isError ? <ErrorState onRetry={() => people.refetch()}/> : peopleResults.length ? <List disablePadding>{peopleResults.map((person) => <ListItem key={person._id} sx={{ px: '10px', mb: '8px', border: '1px solid', borderColor: 'divider', borderRadius: '14px', bgcolor: 'background.paper' }}><ListItemAvatar><IconButton aria-label={`Open ${person.username}'s profile`} onClick={() => navigate(`/profile/${person._id}`)} sx={{ p: 0 }}><UserAvatar username={person.username} avatarUrl={person.avatarUrl} size={44}/></IconButton></ListItemAvatar><ListItemText primary={<Typography component="button" onClick={() => navigate(`/profile/${person._id}`)} sx={{ border: 0, background: 'none', p: 0, cursor: 'pointer', color: 'text.primary', fontWeight: 900, fontSize: '15px' }}>{person.username}</Typography>}/>{user?._id !== person._id && <Button variant="outlined" size="small" onClick={() => handleFollow(person)} disabled={peopleMutation.isPending} sx={{ height: '32px', minWidth: '82px', borderRadius: '16px' }}>{person.following ? 'Following' : 'Follow'}</Button>}</ListItem>)}</List> : <EmptyState/>}
          <LoadMore loading={people.isFetchingNextPage} hasMore={!!people.hasNextPage} onLoad={() => people.fetchNextPage()}/>
        </> : <>
          {posts.isLoading ? <LoadingSkeleton/> : posts.isError ? <ErrorState onRetry={() => posts.refetch()}/> : postResults.length ? postResults.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>) : <EmptyState/>}
          <LoadMore loading={posts.isFetchingNextPage} hasMore={!!posts.hasNextPage} onLoad={() => posts.fetchNextPage()}/>
        </>}
      </Box>
    </Container>
  </Box>;
}
