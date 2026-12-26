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
    queryKey: ['posts', sort],
    queryFn: ({ pageParam }) => api.get('/posts', { params: { sort, limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } }).then((r) => r.data),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.data?.hasMore ? lastPage.data.nextCursor : undefined,
  });

  const posts = feed.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  const openCreate = () => user ? setCreateOpen(true) : navigate('/login', { state: { protectedAction: true } });

  return <><AppHeader/><Box component="main" sx={{ pb: 10 }}><Container maxWidth="md" sx={{ px: { xs: 0, sm: 2 } }}><Box sx={{ pt: { xs: 1.5, sm: 2.5 } }}><FeedFilters value={sort} onChange={(value) => setSort(value)}/><Box sx={{ px: { xs: 1.5, sm: 0 } }}>{feed.isLoading ? <LoadingSkeleton/> : feed.isError ? <ErrorState onRetry={() => feed.refetch()}/> : posts.length === 0 ? <EmptyState/> : posts.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>)}</Box><LoadMore loading={feed.isFetchingNextPage} hasMore={!!feed.hasNextPage} onLoad={() => feed.fetchNextPage()}/></Box></Container></Box><Fab aria-label="Create post" color="primary" onClick={openCreate} sx={{ position: 'fixed', right: { xs: 20, sm: 32 }, bottom: { xs: 76, sm: 32 }, width: 56, height: 56 }}><Add/></Fab><CreatePostDialog open={createOpen} onClose={() => setCreateOpen(false)} onNotify={onNotify}/></>;
}
