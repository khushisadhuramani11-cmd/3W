import { Box, Card, Skeleton, useMediaQuery } from '@mui/material';

export default function FeedLoadingSkeleton() {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const animation = reduceMotion ? false : 'wave';

  return <Box role="status" aria-label="Loading posts" sx={{ display: 'flex', flexDirection: 'column' }}>
    {[0, 1].map((item) => <Card key={item} variant="outlined" sx={{ borderRadius: '14px', borderColor: 'divider', bgcolor: 'background.paper', px: { xs: '12px', sm: '16px' }, py: '12px', mb: '10px', boxShadow: 'none' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Skeleton animation={animation} variant="circular" width={42} height={42}/>
        <Box sx={{ flex: 1, minWidth: 0 }}><Skeleton animation={animation} width="34%"/><Skeleton animation={animation} width="20%"/></Box>
        <Skeleton animation={animation} variant="rounded" width={82} height={36}/>
      </Box>
      <Skeleton animation={animation} width={item === 0 ? '68%' : '48%'} height={24} sx={{ mt: '10px' }}/>
      {item === 0 && <Skeleton animation={animation} variant="rounded" height={180} sx={{ mt: '8px', borderRadius: '10px' }}/>}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', mt: '10px', pt: '4px', borderTop: '1px solid', borderColor: 'divider' }}>
        <Skeleton animation={animation} variant="rounded" width="72%" height={36} sx={{ justifySelf: 'center' }}/>
        <Skeleton animation={animation} variant="rounded" width="72%" height={36} sx={{ justifySelf: 'center' }}/>
      </Box>
    </Card>)}
  </Box>;
}
