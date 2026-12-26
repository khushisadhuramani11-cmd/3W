import { Box, Typography } from '@mui/material';
import BrandIcon from './BrandIcon';

export default function BrandLogo({ showTagline = false, iconSize = 36, sx = {} }) {
  return <Box aria-label={showTagline ? 'Circl — Connect. Share. Belong.' : 'Circl'} sx={{ display: 'inline-flex', alignItems: showTagline ? 'flex-start' : 'center', gap: '8px', minWidth: 0, ...sx }}>
    <BrandIcon size={iconSize} sx={{ mt: showTagline ? '1px' : 0 }}/>
    <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: showTagline ? '4px' : 0 }}>
      <Typography variant="brandWordmark" component="span" sx={{ color: 'text.primary', whiteSpace: 'nowrap' }}>circl.</Typography>
      {showTagline && <Typography variant="secondaryInfo" component="span" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>Connect. Share. Belong.</Typography>}
    </Box>
  </Box>;
}