import { Box, Button, Stack, TextField, Typography } from '@mui/material';

export default function CommentInput({ value, onChange, onSubmit, pending, disabled = false, onLogin }) {
  return <Box component="form" onSubmit={onSubmit} sx={{ borderTop: '1px solid', borderColor: 'divider', p: { xs: '12px', sm: '16px' }, pb: { xs: 'calc(12px + env(safe-area-inset-bottom))', sm: '16px' } }}>
    {disabled && <Typography variant="secondaryInfo" color="text.secondary" sx={{ mb: '8px' }}>Sign in to join the conversation.</Typography>}
    <Stack direction="row" gap="8px" alignItems="flex-end">
      <TextField fullWidth size="small" label="Write a comment" placeholder={disabled ? 'Sign in to comment' : 'Write a comment…'} value={value} onChange={onChange} disabled={disabled || pending} multiline minRows={1} maxRows={4} helperText={!disabled && `${value.length}/500`} slotProps={{ htmlInput: { maxLength: 500, 'aria-label': 'Write a comment' } }} sx={{ '& .MuiFormHelperText-root': { textAlign: 'right', mr: 0, height: '16px' } }}/>
      {disabled ? <Button type="button" variant="contained" onClick={onLogin} sx={{ minHeight: '40px', minWidth: '72px' }}>Log in</Button> : <Button type="submit" variant="contained" disabled={!value.trim() || pending} sx={{ minHeight: '40px', minWidth: '72px' }}>{pending ? 'Sending…' : 'Send'}</Button>}
    </Stack>
  </Box>;
}
