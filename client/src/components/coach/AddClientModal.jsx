import React from 'react';
import { 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    TextField, 
    Button, 
    Typography, 
    Box, 
    IconButton, 
    useTheme, 
    Fade,
    InputAdornment,
    CircularProgress
} from '@mui/material';
import { 
    Close as CloseIcon, 
    Email as EmailIcon, 
    PersonAdd as PersonAddIcon,
    Bolt as BoltIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';

const AddClientModal = ({ open, onClose }) => {
    const theme = useTheme();
    const [email, setEmail] = React.useState('');
    const [loading, setLoading] = React.useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter a client email');
            return;
        }

        setLoading(true);
        try {
            // Mock API call - in a real app, this would call your backend endpoint
            // await axios.post('/api/v1/coach/link-customer', { email });
            
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate delay
            
            toast.success(`Invitation sent to ${email}`, {
                icon: '🚀',
                style: {
                    borderRadius: '12px',
                    background: theme.palette.mode === 'dark' ? '#1e293b' : '#fff',
                    color: theme.palette.text.primary,
                    border: `1px solid ${theme.palette.primary.main}`,
                },
            });
            
            setEmail('');
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add client');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog 
            open={open} 
            onClose={onClose}
            TransitionComponent={Fade}
            transitionDuration={400}
            PaperProps={{
                sx: {
                    borderRadius: 5,
                    bgcolor: 'background.paper',
                    backgroundImage: 'none',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                    width: '100%',
                    maxWidth: 450,
                    overflow: 'hidden'
                }
            }}
        >
            {/* Header with gradient line */}
            <Box sx={{ height: 4, bgcolor: 'primary.main', width: '100%' }} />
            
            <DialogTitle sx={{ p: 3, pb: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ 
                        p: 1, 
                        borderRadius: 2, 
                        bgcolor: 'primary.main', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        boxShadow: `0 4px 14px ${theme.palette.primary.main}60`
                    }}>
                        <PersonAddIcon sx={{ color: 'primary.contrastText', fontSize: 20 }} />
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: -0.5 }}>
                        Add New Athlete
                    </Typography>
                </Box>
                <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 3, pt: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 4, lineHeight: 1.6 }}>
                    Enter the email address of the athlete you want to link to your coaching profile. They must have an active Pumpo account.
                </Typography>

                <form id="add-client-form" onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Athlete Email Address"
                        placeholder="athlete@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        variant="outlined"
                        autoFocus
                        disabled={loading}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <EmailIcon sx={{ color: 'primary.main', opacity: 0.7 }} />
                                </InputAdornment>
                            ),
                            sx: {
                                borderRadius: 3,
                                '& fieldset': { borderWidth: '2px' },
                                '&:hover fieldset': { borderColor: 'primary.main' },
                            }
                        }}
                    />
                </form>

                <Box sx={{ mt: 4, p: 2, borderRadius: 3, bgcolor: 'action.hover', display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                    <BoltIcon sx={{ color: 'primary.main', mt: 0.3 }} fontSize="small" />
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                        Once linked, you'll be able to track their performance, prescribe workouts, and monitor their nutrition in real-time.
                    </Typography>
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 1 }}>
                <Button 
                    onClick={onClose} 
                    sx={{ 
                        borderRadius: 3, 
                        fontWeight: 700, 
                        px: 3,
                        color: 'text.secondary'
                    }}
                >
                    Cancel
                </Button>
                <Button 
                    form="add-client-form"
                    type="submit"
                    variant="contained" 
                    disabled={loading}
                    sx={{ 
                        borderRadius: 3, 
                        fontWeight: 800, 
                        px: 4,
                        py: 1.2,
                        bgcolor: 'primary.main',
                        boxShadow: `0 8px 20px ${theme.palette.primary.main}40`,
                        '&:hover': { bgcolor: 'primary.dark' },
                        minWidth: 140
                    }}
                >
                    {loading ? <CircularProgress size={24} sx={{ color: 'primary.contrastText' }} /> : 'SEND INVITE'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddClientModal;
