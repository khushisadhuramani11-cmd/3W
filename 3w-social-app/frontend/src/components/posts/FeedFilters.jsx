import { Box, Chip } from '@mui/material';

const filters = [
  ['latest', 'All Posts'],
  ['most-liked', 'Most Liked'],
  ['most-commented', 'Most Commented'],
];

export default function FeedFilters({ value, onChange }) {
  return <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', px: { xs: 2, sm: 0 }, pb: 1.5, '&::-webkit-scrollbar': { display: 'none' } }}>
    {filters.map(([key, label]) => <Chip key={key} label={label} clickable onClick={() => onChange(key)} variant={value === key ? 'filled' : 'outlined'} color={value === key ? 'primary' : 'default'} sx={{ flex: '0 0 auto', borderRadius: 2.5, height: 42, fontWeight: 700, px: 0.5 }} />)}
  </Box>;
}
