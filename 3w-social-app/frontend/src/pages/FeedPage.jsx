import { useEffect } from 'react';
import { Box } from '@mui/material';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import FeedFilters from '../components/posts/FeedFilters';
import PostCard from '../components/posts/PostCard';
import QuickPostComposer from '../components/layout/QuickPostComposer';
import { ErrorState, LoadMore } from '../components/common/States';
import FeedEmptyState from '../components/posts/FeedEmptyState';
import FeedLoadingSkeleton from '../components/posts/FeedLoadingSkeleton';

const feedTypes = ['latest', 'following', 'most-liked', 'most-commented'];

export default function FeedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { openCreate, onNotify } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSort = searchParams.get('feed');
  const sort = feedTypes.includes(requestedSort) ? requestedSort : 'latest';

  useEffect(() => {
    if (sort === 'following' && !user) navigate('/login', { replace: true, state: { protectedAction: true } });
  }, [navigate, sort, user]);

  const feed = useInfiniteQuery({
    queryKey: ['posts', sort, user?._id || 'anonymous'],
    queryFn: ({ pageParam }) => api.get('/posts', { params: { sort, limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } }).then((response) => response.data),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.data?.hasMore ? lastPage.data.nextCursor : undefined,
    enabled: sort !== 'following' || Boolean(user),
  });

  const posts = feed.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  const changeSort = (value) => {
    if (value === 'following' && !user) return navigate('/login', { state: { protectedAction: true } });
    setSearchParams(value === 'latest' ? {} : { feed: value });
  };

  if (sort === 'following' && !user) return null;

  return <Box sx={{ minWidth: 0, pt: { xs: '12px', sm: '18px' }, px: { xs: '12px', sm: 0 } }}>
    <QuickPostComposer user={user} onOpen={openCreate}/>
    <FeedFilters value={sort} onChange={changeSort}/>
    <Box>
      {feed.isLoading ? <FeedLoadingSkeleton/> : feed.isError ? <ErrorState onRetry={() => feed.refetch()}/> : posts.length ? posts.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>) : <FeedEmptyState sort={sort} onCreate={openCreate} onExplore={() => navigate('/search')} onShowAll={() => changeSort('latest')}/>}
    </Box>
    {posts.length > 0 && <LoadMore loading={feed.isFetchingNextPage} hasMore={!!feed.hasNextPage} onLoad={() => feed.fetchNextPage()}/>}
  </Box>;
}
