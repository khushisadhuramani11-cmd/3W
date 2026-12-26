import { Box, Chip } from '@mui/material';

const filters = [
  ['latest', 'All Posts'],
  ['following', 'Following'],
  ['most-liked', 'Most Liked'],
  ['most-commented', 'Most Commented'],
];

export default function FeedFilters({ value, onChange }) {
  return <Box role="group" aria-label="Feed filters" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px', minWidth: 0, maxWidth: '100%', overflowX: 'auto', overscrollBehaviorX: 'contain', WebkitOverflowScrolling: 'touch', pb: '10px', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
    {filters.map(([key, label]) => {
      const selected = value === key;
      return <Chip key={key} label={label} clickable onClick={() => onChange(key)} variant="outlined" sx={{ height: '40px', flex: '0 0 auto', px: '4px', fontWeight: 600, whiteSpace: 'nowrap', borderColor: selected ? 'primary.main' : 'divider', color: selected ? 'primary.main' : 'text.secondary', bgcolor: selected ? 'action.selected' : 'transparent', transition: 'color 140ms ease, background-color 140ms ease, border-color 140ms ease', '&:hover': { borderColor: 'primary.main', bgcolor: selected ? 'action.selected' : 'action.hover' }, '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }} />;
    })}
  </Box>;
}
