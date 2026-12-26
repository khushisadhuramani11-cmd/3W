import { useRef } from 'react';
import { Box, Button, IconButton } from '@mui/material';
import { ImageOutlined, DeleteOutlineOutlined } from '@mui/icons-material';

export default function ImageUploader({ preview, onSelect, onRemove, disabled }) {
  const inputRef = useRef(null);
  return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%', minWidth: 0 }}>
    <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a post image" onChange={onSelect}/>
    <Button type="button" aria-label="Choose image" startIcon={<ImageOutlined />} onClick={() => inputRef.current?.click()} disabled={disabled}>Image</Button>
    {preview && <Box sx={{ position: 'relative', mt: '12px', width: '100%', minWidth: 0, overflow: 'hidden', border: '1px solid', borderColor: 'divider', borderRadius: '10px', bgcolor: 'action.hover' }}>
      <Box component="img" src={preview} alt="Selected post image preview" sx={{ display: 'block', width: '100%', maxHeight: { xs: '42vh', sm: '360px' }, objectFit: 'contain', borderRadius: '10px' }}/>
      <IconButton type="button" aria-label="Remove selected image" onClick={onRemove} disabled={disabled} sx={{ position: 'absolute', top: '8px', right: '8px', bgcolor: 'background.paper', '&:hover': { bgcolor: 'action.hover' } }}><DeleteOutlineOutlined /></IconButton>
    </Box>}
  </Box>;
}
