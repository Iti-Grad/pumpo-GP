import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@mui/material';
import { verifyEmailService } from '../../services/auth.service';
import toast from 'react-hot-toast';

export default function VerifyEmail() {
  const { token: tokenParam } = useParams();
  const [searchParams] = useSearchParams();
  // The verification email links with ?token=..., but support /verify-email/:token too
  const token = tokenParam || searchParams.get('token');
  const navigate = useNavigate();
  const [status, setStatus] = useState(token ? 'loading' : 'error'); // loading | success | error

  const sentToken = useRef(null);

  useEffect(() => {
    if (!token) {
      toast.error('Verification link is invalid or incomplete');
      return;
    }
    // The link works once, and React runs effects twice in development
    if (sentToken.current === token) return;
    sentToken.current = token;

    const verify = async () => {
      try {
        await verifyEmailService(token);
        setStatus('success');
        toast.success('Email verified successfully!');
        setTimeout(() => navigate('/login'), 2000);
      } catch (error) {
        setStatus('error');
        toast.error(error.response?.data?.message || 'Verification failed');
      }
    };

    verify();
  }, [token, navigate]);

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'background.default',
      gap: 2,
    }}>
      {status === 'loading' && (
        <>
          <CircularProgress color="primary" />
          <Typography color="text.secondary">Verifying your email...</Typography>
        </>
      )}
      {status === 'success' && (
        <Typography variant="h5" color="primary">
          ✅ Email Verified! Redirecting to login...
        </Typography>
      )}
      {status === 'error' && (
        <Typography variant="h5" color="error">
          ❌ Verification failed. Please try again.
        </Typography>
      )}
    </Box>
  );
}