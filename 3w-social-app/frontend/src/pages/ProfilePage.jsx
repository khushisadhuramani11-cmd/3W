import { useState } from 'react';
import { Box, Container, Typography, Button, Tabs, Tab, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CalendarMonthOutlined } from '@mui/icons-material';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import UserAvatar from '../components/common/UserAvatar';
import PostCard from '../components/posts/PostCard';
import EditProfileDialog from '../components/profile/EditProfileDialog';
import ProfileListsDialog from '../components/profile/ProfileListsDialog';
import { ErrorState, LoadMore } from '../components/common/States';
import FeedLoadingSkeleton from '../components/posts/FeedLoadingSkeleton';

function ProfileLoadingState() {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animation = reduceMotion ? false : 'wave';
  return <Box sx={{ p: { xs: '12px', sm: '18px' } }}>
    <Skeleton animation={animation} variant="rounded" height={180} sx={{ borderRadius: '16px' }}/>
    <Box sx={{ mt: '-42px', ml: '14px', position: 'relative' }}><Skeleton animation={animation} variant="circular" width={92} height={92}/></Box>
    <Skeleton animation={animation} width="42%" height={34} sx={{ mt: '12px' }}/>
    <Skeleton animation={animation} width="68%" height={24}/>
    <Box sx={{ display: 'flex', gap: '24px', mt: '18px' }}>{[0, 1, 2].map((item) => <Skeleton animation={animation} key={item} width={72} height={40}/>)}</Box>
  </Box>;
}

function ProfileActivityEmptyState({ tab, isOwnProfile, onCreate }) {
  const title = tab === 'posts' ? 'No published posts yet' : tab === 'liked' ? 'No liked posts yet' : 'No commented posts yet';
  const message = tab === 'posts' && isOwnProfile ? 'Share your first post with the Circl community.' : tab === 'posts' ? 'This profile has not shared any posts yet.' : tab === 'liked' ? 'Posts this person likes will appear here.' : 'Posts this person comments on will appear here.';
  return <Box component="section" sx={{ textAlign: 'center', py: { xs: '36px', sm: '48px' }, px: '16px' }}>
    <Typography variant="sectionHeading">{title}</Typography>
    <Typography variant="secondaryInfo" color="text.secondary" sx={{ mt: '8px', mb: tab === 'posts' && isOwnProfile ? '18px' : 0 }}>{message}</Typography>
    {tab === 'posts' && isOwnProfile && <Button variant="contained" onClick={onCreate}>Create a post</Button>}
  </Box>;
}

export default function ProfilePage() {
  const { userId } = useParams();
  const { onNotify, openCreate } = useOutletContext();
  const { user } = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [listType, setListType] = useState(null);

  const profile = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => api.get(`/users/${userId}/profile`).then((response) => response.data.data),
    enabled: Boolean(userId),
  });

  const activity = useInfiniteQuery({
    queryKey: ['profile-activity', userId, tab, user?._id || 'anonymous'],
    queryFn: ({ pageParam }) => api.get(`/users/${userId}/activity/${tab}`, { params: { limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } }).then((response) => response.data),
    initialPageParam: null,
    enabled: Boolean(profile.data),
    getNextPageParam: (lastPage) => lastPage.data?.hasMore ? lastPage.data.nextCursor : undefined,
  });

  const followMutation = useMutation({
    mutationFn: () => profile.data?.following ? api.delete(`/users/${userId}/follow`) : api.put(`/users/${userId}/follow`),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['profile', userId] });
      const previous = queryClient.getQueryData(['profile', userId]);
      queryClient.setQueryData(['profile', userId], (old) => old ? { ...old, following: !old.following, followersCount: Math.max(0, old.followersCount + (old.following ? -1 : 1)) } : old);
      return { previous };
    },
    onError: (error, variables, context) => {
      queryClient.setQueryData(['profile', userId], context?.previous);
      onNotify?.(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login', { state: { protectedAction: true } });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['profile-list'] });
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
      queryClient.invalidateQueries({ queryKey: ['discovery-people'] });
      queryClient.invalidateQueries({ queryKey: ['search-posts'] });
    },
  });

  const handleFollow = () => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    followMutation.mutate();
  };

  const posts = activity.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  const data = profile.data;
  const joined = data?.user?.createdAt ? new Date(data.user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';

  return <><Box component="main"><Container maxWidth="md" disableGutters sx={{ maxWidth: { xs: '100%', md: '760px' } }}>
    {profile.isLoading ? <ProfileLoadingState/> : profile.isError ? <ErrorState title="Couldn’t load this profile" message="The profile may be unavailable. Check your connection and try again." onRetry={() => profile.refetch()}/> : data && <>
      <Box sx={{ height: { xs: '150px', sm: '210px' }, mx: { xs: 0, sm: '12px' }, mt: { xs: 0, sm: '12px' }, borderRadius: { xs: 0, sm: '16px' }, overflow: 'hidden', bgcolor: 'action.hover', backgroundImage: data.user.coverImageUrl ? `linear-gradient(var(--circl-overlay), var(--circl-overlay)), url(${data.user.coverImageUrl})` : `linear-gradient(125deg, ${theme.palette.background.elevated}, ${alpha(theme.palette.primary.main, 0.14)})`, backgroundSize: 'cover', backgroundPosition: 'center' }}/>
      <Box sx={{ px: { xs: '14px', sm: '18px' }, mt: '-42px', position: 'relative' }}>
        <Box sx={{ width: '92px', height: '92px', borderRadius: '50%', bgcolor: 'background.default', p: '4px' }}><UserAvatar username={data.user.username} avatarUrl={data.user.avatarUrl} size={84}/></Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', mt: '8px' }}>
            <Box sx={{ minWidth: 0, flex: 1 }}><Typography variant="pageHeading" sx={{ overflowWrap: 'anywhere' }}>{data.user.username}</Typography>{data.user.bio && <Typography variant="secondaryInfo" sx={{ mt: '8px', maxWidth: '520px', color: 'text.secondary', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{data.user.bio}</Typography>}{joined && <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', mt: '8px', color: 'text.secondary' }}><CalendarMonthOutlined sx={{ fontSize: '16px' }}/><Typography variant="timestamp">Joined {joined}</Typography></Box>}</Box>
            {data.isOwnProfile ? <Button variant="outlined" onClick={() => setEditOpen(true)} sx={{ minHeight: '44px', flex: '0 0 auto' }}>Edit Profile</Button> : <Button variant="outlined" onClick={handleFollow} disabled={followMutation.isPending} sx={{ minHeight: '44px', minWidth: '86px', flex: '0 0 auto' }}>{data.following ? 'Following' : 'Follow'}</Button>}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', mt: '14px' }}>
          <Box sx={{ textAlign: 'left' }}><Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>{data.postCount}</Typography><Typography variant="timestamp" color="text.secondary">Posts</Typography></Box>
          <Button aria-label={`${data.followersCount} followers`} onClick={() => setListType('followers')} sx={{ p: 0, minWidth: '44px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', color: 'text.primary' }}><Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>{data.followersCount}</Typography><Typography variant="timestamp" color="text.secondary" sx={{ textTransform: 'none' }}>Followers</Typography></Button>
          <Button aria-label={`${data.followingCount} following`} onClick={() => setListType('following')} sx={{ p: 0, minWidth: '44px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', color: 'text.primary' }}><Typography sx={{ fontWeight: 700, lineHeight: 1.2 }}>{data.followingCount}</Typography><Typography variant="timestamp" color="text.secondary" sx={{ textTransform: 'none' }}>Following</Typography></Button>
        </Box>
      </Box>

      <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth" sx={{ mt: '12px', borderBottom: '1px solid', borderColor: 'divider' }}><Tab value="posts" label="Posts"/><Tab value="liked" label="Liked"/><Tab value="commented" label="Commented"/></Tabs>
      <Box sx={{ px: { xs: '10px', sm: '12px' }, mt: '12px' }}>
        {activity.isLoading ? <FeedLoadingSkeleton/> : activity.isError ? <ErrorState title="Couldn’t load activity" message="Check your connection and try again." onRetry={() => activity.refetch()}/> : posts.length ? posts.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>) : <ProfileActivityEmptyState tab={tab} isOwnProfile={data.isOwnProfile} onCreate={openCreate}/>}
        {posts.length > 0 && <LoadMore loading={activity.isFetchingNextPage} hasMore={!!activity.hasNextPage} onLoad={() => activity.fetchNextPage()}/>}
      </Box>
    </>}
  </Container></Box>
  <EditProfileDialog key={`${userId}-${data?.user?.bio || ''}-${data?.user?.avatarUrl || ''}-${data?.user?.coverImageUrl || ''}`} open={editOpen} onClose={() => setEditOpen(false)} profile={data} userId={userId} onNotify={onNotify}/>
  <ProfileListsDialog open={Boolean(listType)} onClose={() => setListType(null)} userId={userId} type={listType}/>
  </>;
}
