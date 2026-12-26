import { Box, Button, Typography } from '@mui/material';

export default function FeedEmptyState({ sort, onCreate, onExplore, onShowAll }) {
  const isFollowing = sort === 'following';
  const isFiltered = sort === 'most-liked' || sort === 'most-commented';
  const title = isFollowing ? 'Your following feed is quiet' : isFiltered ? 'No posts match this feed yet' : 'The feed is waiting';
  const description = isFollowing
    ? 'Explore people and follow the voices you want to hear from.'
    : isFiltered
      ? 'Try the latest posts to see what the community is sharing.'
      : 'Start the conversation by sharing your first post.';
  const action = isFollowing
    ? { label: 'Explore people', onClick: onExplore }
    : isFiltered
      ? { label: 'View all posts', onClick: onShowAll }
      : { label: 'Create a post', onClick: onCreate };

  return <Box component="section" sx={{ textAlign: 'center', py: { xs: '36px', sm: '48px' }, px: '16px' }}>
    <Typography variant="sectionHeading">{title}</Typography>
    <Typography variant="secondaryInfo" color="text.secondary" sx={{ mt: '8px', mb: '18px', maxWidth: '360px', mx: 'auto' }}>{description}</Typography>
    <Button variant={isFiltered ? 'outlined' : 'contained'} onClick={action.onClick}>{action.label}</Button>
  </Box>;
}
