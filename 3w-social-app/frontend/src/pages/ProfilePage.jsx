import { useState } from 'react';
import { Box, Container, Typography, Button, Tabs, Tab, CircularProgress } from '@mui/material';
import { CalendarMonthOutlined } from '@mui/icons-material';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { api, apiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppHeader from '../components/layout/AppHeader';
import UserAvatar from '../components/common/UserAvatar';
import PostCard from '../components/posts/PostCard';
import EditProfileDialog from '../components/profile/EditProfileDialog';
import ProfileListsDialog from '../components/profile/ProfileListsDialog';
import { EmptyState, ErrorState, LoadingSkeleton, LoadMore } from '../components/common/States';

export default function ProfilePage({ onNotify }) {
  const { userId } = useParams();
  const { user } = useAuth();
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
      queryClient.setQueryData(['profile', userId], context.previous);
      onNotify(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['profile-list', userId] });
    },
  });

  const handleFollow = () => {
    if (!user) return navigate('/login', { state: { protectedAction: true } });
    followMutation.mutate();
  };

  const posts = activity.data?.pages.flatMap((page) => page.data?.posts || []) || [];
  const data = profile.data;
  const joined = data?.user?.createdAt ? new Date(data.user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';

  return <><AppHeader/><Box component="main" sx={{ pb: '72px' }}><Container maxWidth="md" disableGutters sx={{ maxWidth: { xs: '100%', md: '760px' } }}>
    {profile.isLoading ? <Box sx={{ p: '32px' }}><CircularProgress/></Box> : profile.isError ? <ErrorState onRetry={() => profile.refetch()}/> : data && <>
      <Box sx={{ height: { xs: '150px', sm: '210px' }, mx: { xs: 0, sm: '12px' }, mt: { xs: 0, sm: '12px' }, borderRadius: { xs: 0, sm: '16px' }, overflow: 'hidden', bgcolor: 'action.hover', backgroundImage: data.user.coverImageUrl ? `linear-gradient(rgba(13,18,32,.05), rgba(13,18,32,.05)), url(${data.user.coverImageUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}/>
      <Box sx={{ px: { xs: '14px', sm: '18px' }, mt: '-42px', position: 'relative' }}>
        <Box sx={{ width: '92px', height: '92px', borderRadius: '50%', bgcolor: 'background.default', p: '4px' }}><UserAvatar username={data.user.username} avatarUrl={data.user.avatarUrl} size={84}/></Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', mt: '8px' }}>
          <Box sx={{ minWidth: 0 }}><Typography sx={{ fontSize: '20px', lineHeight: 1.2, fontWeight: 900, overflowWrap: 'anywhere' }}>{data.user.username}</Typography>{data.user.bio && <Typography sx={{ mt: '8px', maxWidth: '520px', color: 'text.secondary', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{data.user.bio}</Typography>}<Box sx={{ display: 'flex', alignItems: 'center', gap: '5px', mt: '8px', color: 'text.secondary' }}><CalendarMonthOutlined sx={{ fontSize: '16px' }}/><Typography sx={{ fontSize: '12px' }}>Joined {joined}</Typography></Box></Box>
          {data.isOwnProfile ? <Button variant="outlined" onClick={() => setEditOpen(true)} sx={{ height: '36px', borderRadius: '18px', flex: '0 0 auto' }}>Edit Profile</Button> : <Button variant="outlined" onClick={handleFollow} disabled={followMutation.isPending} sx={{ height: '36px', minWidth: '86px', borderRadius: '18px', flex: '0 0 auto' }}>{data.following ? 'Following' : 'Follow'}</Button>}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', mt: '14px' }}>
          <Box sx={{ textAlign: 'left' }}><Typography sx={{ fontWeight: 900 }}>{data.postCount}</Typography><Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>Posts</Typography></Box>
          <Button onClick={() => setListType('followers')} sx={{ p: 0, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', color: 'text.primary' }}><Typography sx={{ fontWeight: 900, lineHeight: 1.2 }}>{data.followersCount}</Typography><Typography sx={{ fontSize: '12px', color: 'text.secondary', textTransform: 'none' }}>Followers</Typography></Button>
          <Button onClick={() => setListType('following')} sx={{ p: 0, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', color: 'text.primary' }}><Typography sx={{ fontWeight: 900, lineHeight: 1.2 }}>{data.followingCount}</Typography><Typography sx={{ fontSize: '12px', color: 'text.secondary', textTransform: 'none' }}>Following</Typography></Button>
        </Box>
      </Box>

      <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth" sx={{ mt: '12px', borderBottom: '1px solid', borderColor: 'divider' }}><Tab value="posts" label="Posts"/><Tab value="liked" label="Liked"/><Tab value="commented" label="Commented"/></Tabs>
      <Box sx={{ px: { xs: '10px', sm: '12px' }, mt: '12px' }}>
        {activity.isLoading ? <LoadingSkeleton/> : activity.isError ? <ErrorState onRetry={() => activity.refetch()}/> : posts.length ? posts.map((post) => <PostCard key={post._id} post={post} onNotify={onNotify}/>) : <EmptyState/>}
        <LoadMore loading={activity.isFetchingNextPage} hasMore={!!activity.hasNextPage} onLoad={() => activity.fetchNextPage()}/>
      </Box>
    </>}
  </Container></Box>
  <EditProfileDialog key={`${userId}-${data?.user?.bio || ''}-${data?.user?.avatarUrl || ''}-${data?.user?.coverImageUrl || ''}`} open={editOpen} onClose={() => setEditOpen(false)} profile={data} userId={userId} onNotify={onNotify}/>
  <ProfileListsDialog open={Boolean(listType)} onClose={() => setListType(null)} userId={userId} type={listType}/>
  </>;
}
