import { Box } from '@mui/material';
import GoogleButton from './GoogleButton';
import useFetched from '../../hooks/useFetched';
import API from '../../services/api';

const fetchSignInOptions = () => API.get('/auth/options').then((res) => res.data.data);

export default function SocialButtons() {
  // Shown only when the server can sign people in with Google
  const { data: options } = useFetched('sign-in-options', fetchSignInOptions);
  if (!options?.google) return null;

  return (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <GoogleButton />
    </Box>
  );
}