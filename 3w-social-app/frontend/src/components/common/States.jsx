import { Box, Button, CircularProgress, Skeleton, Typography } from '@mui/material';

export function LoadingSkeleton() {
  return <Box sx={{ display: 'grid', gap: 2 }}>{[0, 1, 2].map((item) => <Box key={item} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 2, bgcolor: 'background.paper' }}><Box display="flex" gap={1.5}><Skeleton variant="circular" width={44} height={44}/><Box flex={1}><Skeleton width="32%"/><Skeleton width="18%"/></Box></Box><Skeleton height={50} sx={{ mt: 1 }}/><Skeleton variant="rounded" height={180} sx={{ mt: 1 }}/></Box>)}</Box>;
}

export function EmptyState() { return <Box textAlign="center" py={8}><Typography variant="sectionHeading">No posts yet</Typography><Typography variant="secondaryInfo" color="text.secondary" mt={1}>Be the first person to share something.</Typography></Box>; }
export function ErrorState({ onRetry, title = 'Couldn’t load the feed', message = 'Check your connection and try again.' }) { return <Box textAlign="center" py={6}><Typography fontWeight={800}>{title}</Typography><Typography color="text.secondary" mt={1} mb={2}>{message}</Typography><Button variant="contained" onClick={onRetry}>Retry</Button></Box>; }
export function LoadMore({ loading, hasMore, onLoad }) { return <Box textAlign="center" py={2}>{loading ? <CircularProgress size={28}/> : hasMore ? <Button variant="text" onClick={onLoad}>Load more</Button> : <Typography variant="caption" color="text.secondary">You’re all caught up</Typography>}</Box>; }
