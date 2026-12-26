import { useState } from 'react';
import { Box, Container, Fab } from '@mui/material';
import { Add } from '@mui/icons-material';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppHeader from '../components/layout/AppHeader';
import FeedFilters from '../components/posts/FeedFilters';
import PostCard from '../components/posts/PostCard';
import CreatePostDialog from '../components/posts/CreatePostDialog';
import { LoadingSkeleton, EmptyState, ErrorState, LoadMore } from '../components/common/States';

export default function FeedPage({ onNotify }) {
  const [sort, setSort] = useState('latest');
  const [createOpen, setCreateOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const feed = useInfiniteQuery({
    queryKey: ['posts', sort, user?._id || 'anonymous'],
    queryFn: ({ pageParam }) => api.get('/posts', { params: { sort, limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } }).then((response) => response.data),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.data?.hasMore ? lastPage.data.nextCursor : undefined,
  });

  const posts = feed.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  const openCreate = () => user ? setCreateOpen(true) : navigate('/login', { state: { protectedAction: true } });
  const changeSort = (value) => {
    if (value === 'following' && !user) return navigate('/login', { state: { protectedAction: true } });
    setSort(value);
  };

  return <>
    <AppHeader/>
    <Box component="main" sx={{ pb: '72px' }}>
      <Container maxWidth="md" disableGutters sx={{ maxWidth: { xs: '100%', md: '760px' } }}>
        <Box sx={{ pt: { xs: '12px', sm: '18px' } }}>
          <FeedFilters value={sort} onChange={changeSort}/>
          <Box sx={{ px: { xs: '10px', sm: '12px' } }}>
            {feed.isLoading ? <LoadingSkeleton/> : feed.isError ? <ErrorState onRetry={() => feed.refetch()}/> : posts.length === 0 ? sort === 'following' ? <EmptyState /> : <EmptyState/> : posts.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>)}
          </Box>
          <LoadMore loading={feed.isFetchingNextPage} hasMore={!!feed.hasNextPage} onLoad={() => feed.fetchNextPage()}/>
        </Box>
      </Container>
    </Box>
    <Fab aria-label="Create post" onClick={openCreate} sx={{ position: 'fixed', right: { xs: '16px', sm: '24px' }, bottom: { xs: '20px', sm: '24px' }, width: '50px', height: '50px', bgcolor: 'background.paper', color: 'primary.main', border: '1px solid', borderColor: 'primary.main', boxShadow: 'none', '&:hover': { bgcolor: 'background.paper' } }}><Add/></Fab>
    <CreatePostDialog open={createOpen} onClose={() => setCreateOpen(false)} onNotify={onNotify}/>
  </>;
}
