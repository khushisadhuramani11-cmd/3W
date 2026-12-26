import { Box, Button, Stack, TextField } from '@mui/material';

export default function CommentInput({ value, onChange, onSubmit, pending }) {
  return <Box component="form" onSubmit={onSubmit} sx={{ borderTop: '1px solid', borderColor: 'divider', p: 2 }}><Stack direction="row" gap={1}><TextField fullWidth size="small" placeholder="Write a comment…" value={value} onChange={onChange} inputProps={{ maxLength: 500 }} multiline maxRows={3}/><Button type="submit" variant="contained" disabled={!value.trim() || pending}>Post</Button></Stack></Box>;
}
