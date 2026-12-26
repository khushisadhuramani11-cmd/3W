import { useRef } from 'react';
import { Box, Button, IconButton } from '@mui/material';
import { ImageOutlined, DeleteOutlineOutlined } from '@mui/icons-material';

export default function ImageUploader({ preview, onSelect, onRemove, disabled }) {
  const inputRef = useRef(null);
  return <><input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={onSelect}/><Button startIcon={<ImageOutlined />} onClick={() => inputRef.current?.click()} disabled={disabled}>Image</Button>{preview && <Box position="relative" mt={1}><Box component="img" src={preview} alt="Selected post preview" sx={{ width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 2 }}/><IconButton aria-label="Remove selected image" onClick={onRemove} sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}><DeleteOutlineOutlined /></IconButton></Box>}</>;
}
