import { Box } from '@mui/material';

export default function BrandIcon({ size = 36, sx = {} }) {
  return <Box component="svg" viewBox="0 0 48 48" role="img" aria-label="Circl connection mark" focusable="false" sx={{ display: 'block', width: size, height: size, flex: '0 0 auto', color: 'primary.main', overflow: 'visible', ...sx }}>
    <path d="M14 15h20M16 19l6 11m10-11-6 11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.42"/>
    <g fill="background.paper" stroke="currentColor" strokeWidth="2.5">
      <circle cx="14" cy="15" r="8"/>
      <circle cx="34" cy="15" r="8"/>
      <circle cx="24" cy="33" r="8"/>
    </g>
    <g fill="currentColor">
      <circle cx="14" cy="15" r="2.4"/>
      <circle cx="34" cy="15" r="2.4"/>
      <circle cx="24" cy="33" r="2.4"/>
    </g>
  </Box>;
}