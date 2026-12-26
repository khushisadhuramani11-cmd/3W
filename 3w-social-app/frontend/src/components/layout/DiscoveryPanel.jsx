import { useMemo } from 'react';
import { Box, Button, IconButton, Link as MuiLink, Typography } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';

export default function DiscoveryPanel({ onNotify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const discovery = useQuery({
    queryKey: ['discovery-people', user?._id || 'anonymous'],
    queryFn: () => api.get('/posts', { params: { sort: 'latest', limit: 30 } }).then((response) => response.data.data.posts || []),
    staleTime: 30000,
  });

  const people = useMemo(() => {
    const seen = new Set();
    return (discovery.data || []).reduce((results, post) => {
      if (!post.authorId || post.authorId === user?._id || seen.has(post.authorId)) return results;
      seen.add(post.authorId);
      results.push({ id: post.authorId, username: post.username, avatarUrl: post.authorAvatarUrl, following: Boolean(post.followingByMe) });
      return results;
    }, []).slice(0, 5);
  }, [discovery.data, user?._id]);

  const followMutation = useMutation({
    mutationFn: (person) => person.following ? api.delete(`/users/${person.id}/follow`) : api.put(`/users/${person.id}/follow`),
    onError: (error) => {
      onNotify?.(apiError(error), 'error');
      if (error.response?.status === 401) navigate('/login', { state: { protectedAction: true } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discovery-people'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['profile-list'] });
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
      queryClient.invalidateQueries({ queryKey: ['search-posts'] });
    },
  });

  if (!people.length) return null;

  return <Box component="aside" aria-label="People in your feed" sx={{ position: 'sticky', top: '84px', alignSelf: 'start', display: 'none', '@media (min-width: 1280px)': { display: 'block' }, minWidth: 0, py: '12px' }}>
    <Box sx={{ p: '16px', border: '1px solid', borderColor: 'divider', borderRadius: '14px', bgcolor: 'background.paper' }}>
      <Typography variant="sectionHeading" sx={{ display: 'block', mb: '14px' }}>People in your feed</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {people.map((person) => <Box key={person.id} sx={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
          <IconButton aria-label={`Open ${person.username}'s profile`} onClick={() => navigate(`/profile/${person.id}`)} sx={{ p: 0, flex: '0 0 auto' }}><UserAvatar username={person.username} avatarUrl={person.avatarUrl} size={38}/></IconButton>
          <MuiLink component={Link} to={`/profile/${person.id}`} underline="none" color="text.primary" sx={{ flex: 1, minWidth: 0, fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{person.username}</MuiLink>
          <Button variant={person.following ? 'outlined' : 'text'} size="small" disabled={followMutation.isPending} onClick={() => {
            if (!user) return navigate('/login', { state: { protectedAction: true } });
            followMutation.mutate(person);
          }} sx={{ minWidth: 0, px: '8px', py: '4px', fontSize: '12px', flex: '0 0 auto' }}>{person.following ? 'Following' : 'Follow'}</Button>
        </Box>)}
      </Box>
      {location.pathname !== '/search' && <MuiLink component={Link} to="/search" underline="none" sx={{ display: 'inline-flex', mt: '16px', fontSize: '13px', fontWeight: 700, color: 'primary.main' }}>Explore more</MuiLink>}
    </Box>
  </Box>;
}
