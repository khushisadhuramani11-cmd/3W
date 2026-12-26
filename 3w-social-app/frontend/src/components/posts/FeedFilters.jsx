import { Box, Chip } from '@mui/material';

const filters = [
  ['latest', 'All Posts'],
  ['following', 'Following'],
  ['most-liked', 'Most Liked'],
  ['most-commented', 'Most Commented'],
];

export default function FeedFilters({ value, onChange }) {
  return <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px', overflowX: 'auto', px: { xs: '12px', sm: 0 }, pb: '10px', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
    {filters.map(([key, label]) => <Chip key={key} label={label} clickable onClick={() => onChange(key)} variant="outlined" sx={{ height: '36px', flex: '0 0 auto', borderRadius: '18px', px: '4px', fontWeight: 700, whiteSpace: 'nowrap', borderColor: value === key ? '#1687FF' : 'divider', color: value === key ? '#1687FF' : 'text.secondary', bgcolor: value === key ? 'rgba(22,135,255,.09)' : 'transparent', '&:hover': { borderColor: '#1687FF', bgcolor: 'rgba(22,135,255,.06)' } }} />)}
  </Box>;
}
