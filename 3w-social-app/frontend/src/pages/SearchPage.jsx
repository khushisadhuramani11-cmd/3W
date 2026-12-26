import { useEffect, useState } from 'react';
import { Box, IconButton, TextField, Tabs, Tab, Button, Typography, InputAdornment, List, ListItem, ListItemAvatar, ListItemText, Skeleton, useMediaQuery } from '@mui/material';
import { ArrowBack, Clear, SearchOffOutlined, SearchOutlined } from '@mui/icons-material';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import UserAvatar from '../components/common/UserAvatar';
import PostCard from '../components/posts/PostCard';
import { ErrorState, LoadMore } from '../components/common/States';
import FeedLoadingSkeleton from '../components/posts/FeedLoadingSkeleton';

function PeopleLoadingSkeleton() {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animation = reduceMotion ? false : 'wave';
  return <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    {[0, 1, 2].map((item) => <Box key={item} sx={{ display: 'flex', alignItems: 'center', gap: '12px', p: '12px', border: '1px solid', borderColor: 'divider', borderRadius: '14px', bgcolor: 'background.paper' }}>
      <Skeleton animation={animation} variant="circular" width={44} height={44}/>
      <Box sx={{ flex: 1 }}><Skeleton animation={animation} width="38%"/><Skeleton animation={animation} width="68%"/></Box>
      <Skeleton animation={animation} variant="rounded" width={82} height={36}/>
    </Box>)}
  </Box>;
}

function SearchEmptyState({ tab, query }) {
  const hasQuery = Boolean(query.trim());
  const title = hasQuery ? tab === 'people' ? 'No matching people found' : 'No matching posts found' : 'Search people and posts';
  const message = hasQuery ? 'Try another name or keyword.' : 'Find a profile by username or a post by its text.';
  return <Box component="section" sx={{ textAlign: 'center', py: { xs: '48px', sm: '64px' }, px: '16px' }}>
    <SearchOffOutlined sx={{ color: 'text.secondary', fontSize: '32px', mb: '8px' }}/>
    <Typography variant="sectionHeading">{title}</Typography>
    <Typography variant="secondaryInfo" color="text.secondary" sx={{ mt: '8px' }}>{message}</Typography>
  </Box>;
}

export default function SearchPage() {
  const navigate = useNavigate();
  const { onNotify } = useOutletContext();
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
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueriesData({ queryKey: ['search-users'] });
      const previousPosts = queryClient.getQueriesData({ queryKey: ['posts'] });
      queryClient.setQueriesData({ queryKey: ['search-users'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, users: page.data.users.map((item) => item._id === person._id ? { ...item, following: !following } : item) } })) } : old);
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old) => old ? { ...old, pages: old.pages.map((page) => ({ ...page, data: { ...page.data, posts: page.data.posts.map((item) => item.authorId === person._id ? { ...item, followingByMe: !following } : item) } })) } : old);
      return { previous, previousPosts };
    },
    onError: (error, variables, context) => {
      context?.previous?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      context?.previousPosts?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      onNotify(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login', { state: { protectedAction: true } });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['search-posts'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['profile-list'] });
      queryClient.invalidateQueries({ queryKey: ['discovery-people'] });
    },
  });

  const handleFollow = (person) => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    peopleMutation.mutate({ person, following: person.following });
  };

  const peopleResults = people.data?.pages.flatMap((page) => page.data?.users || []) || [];
  const postResults = posts.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  const isDebouncing = Boolean(input.trim()) && input.trim() !== query;
  return <Box sx={{ minWidth: 0, pt: { xs: '10px', sm: '18px' }, px: { xs: '12px', sm: 0 } }}>
    <Typography variant="pageHeading" sx={{ mb: '12px' }}>Explore</Typography>
    <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px', mb: '14px' }}>
      <IconButton aria-label="Back" onClick={() => navigate(-1)}><ArrowBack/></IconButton>
      <TextField fullWidth autoFocus placeholder="Search people or posts" value={input} onChange={(event) => setInput(event.target.value)} size="small" slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small"/></InputAdornment>, endAdornment: input ? <InputAdornment position="end"><IconButton aria-label="Clear search" onClick={() => { setInput(''); setQuery(''); }} size="small"><Clear fontSize="small"/></IconButton></InputAdornment> : null }, htmlInput: { maxLength: 100, 'aria-label': 'Search people or posts' } }} sx={{ '& .MuiOutlinedInput-root': { height: '44px' } }}/>
    </Box>
    <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth" sx={{ borderBottom: '1px solid', borderColor: 'divider' }}><Tab value="people" label="People"/><Tab value="posts" label="Posts"/></Tabs>
    <Box sx={{ pt: '12px' }} aria-busy={isDebouncing || undefined}>
      {!query ? <SearchEmptyState tab={tab} query={query}/> : isDebouncing ? tab === 'people' ? <PeopleLoadingSkeleton/> : <FeedLoadingSkeleton/> : tab === 'people' ? <>
        {people.isLoading ? <PeopleLoadingSkeleton/> : people.isError ? <ErrorState title="Couldn’t load people" message="Check your connection and try again." onRetry={() => people.refetch()}/> : peopleResults.length ? <List disablePadding>{peopleResults.map((person) => <ListItem key={person._id} sx={{ px: '10px', py: '10px', mb: '8px', border: '1px solid', borderColor: 'divider', borderRadius: '14px', bgcolor: 'background.paper' }}><ListItemAvatar><IconButton aria-label={`Open ${person.username}'s profile`} onClick={() => navigate(`/profile/${person._id}`)} sx={{ p: 0, width: 44, height: 44 }}><UserAvatar username={person.username} avatarUrl={person.avatarUrl} size={44}/></IconButton></ListItemAvatar><ListItemText primary={<Typography component="button" variant="username" onClick={() => navigate(`/profile/${person._id}`)} sx={{ border: 0, background: 'none', p: 0, cursor: 'pointer', color: 'text.primary', textAlign: 'left' }}>{person.username}</Typography>} secondary={person.bio ? <Typography variant="secondaryInfo" color="text.secondary" sx={{ display: '-webkit-box', overflow: 'hidden', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflowWrap: 'anywhere' }}>{person.bio}</Typography> : null} sx={{ my: 0, minWidth: 0, mr: '8px' }}/> {user?._id !== person._id && <Button variant="outlined" size="small" onClick={() => handleFollow(person)} disabled={peopleMutation.isPending} sx={{ height: '40px', minWidth: '82px', flex: '0 0 auto' }}>{person.following ? 'Following' : 'Follow'}</Button>}</ListItem>)}</List> : <SearchEmptyState tab="people" query={query}/>}
        <LoadMore loading={people.isFetchingNextPage} hasMore={!!people.hasNextPage} onLoad={() => people.fetchNextPage()}/>
      </> : <>
        {posts.isLoading ? <FeedLoadingSkeleton/> : posts.isError ? <ErrorState title="Couldn’t load posts" message="Check your connection and try again." onRetry={() => posts.refetch()}/> : postResults.length ? postResults.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>) : <SearchEmptyState tab="posts" query={query}/>}
        <LoadMore loading={posts.isFetchingNextPage} hasMore={!!posts.hasNextPage} onLoad={() => posts.fetchNextPage()}/>
      </>}
    </Box>
  </Box>;
}
