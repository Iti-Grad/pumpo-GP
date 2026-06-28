import { useState } from 'react';
import {
    Button, Box, IconButton,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import PersonRemoveAlt1Icon from '@mui/icons-material/PersonRemoveAlt1';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useLanguage } from '../../context/LanguageContext';
import { useConnectionStatus, useConnectionActions } from '../../store/connections/connectionSelectors';
import { useUser } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';

export default function ConnectionButton({ targetUserId, targetUserRole }) {
    const [busy, setBusy] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [removeOpen, setRemoveOpen] = useState(false);
    const { t, isRTL } = useLanguage();
    const iconRTL = isRTL ? { '& .MuiButton-startIcon': { marginLeft: '8px', marginRight: '-2px' } } : {};
    const currentUser = useUser();
    const status = useConnectionStatus(targetUserId);
    const { sendRequest, acceptRequest, rejectRequest, cancelSentRequest, removeConnection } = useConnectionActions();

    if (!targetUserId || targetUserId?.toString() === currentUser?._id?.toString()) return null;
    if (currentUser?.role === 'Admin' || targetUserRole === 'Admin') return null;

    const handle = async (action) => {
        setBusy(true);
        try {
            await action();
        } catch (err) {
            toast.error(err?.response?.data?.message || t('connections.actions.action_failed'));
        } finally {
            setBusy(false);
        }
    };

    const handleCancelConfirm = async () => {
        setCancelOpen(false);
        await handle(() => cancelSentRequest(targetUserId));
    };

    const handleRemoveConfirm = async () => {
        setRemoveOpen(false);
        await handle(() => removeConnection(targetUserId));
    };

    if (status === 'none') {
        return (
            <Button
                size="small"
                variant="outlined"
                startIcon={<PersonAddAlt1Icon sx={{ fontSize: '13px !important' }} />}
                disabled={busy}
                onClick={() => handle(() => sendRequest(targetUserId))}
                sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0, ...iconRTL }}
            >
                {t('connections.actions.connect')}
            </Button>
        );
    }

    if (status === 'pending_sent') {
        return (
            <>
                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<HourglassEmptyIcon sx={{ fontSize: '12px !important' }} />}
                    disabled={busy}
                    onClick={() => setCancelOpen(true)}
                    sx={{
                        fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0,
                        borderColor: 'text.disabled', color: 'text.secondary',
                        '&:hover': { borderColor: 'error.main', color: 'error.main', bgcolor: 'error.light' + '14' },
                        ...iconRTL,
                    }}
                >
                    {t('connections.actions.request_sent')}
                </Button>

                <Dialog
                    open={cancelOpen}
                    onClose={() => setCancelOpen(false)}
                    PaperProps={{ sx: { borderRadius: 2, minWidth: 280 } }}
                >
                    <DialogTitle sx={{ fontSize: 15, fontWeight: 700, pb: 1 }}>
                        {t('connections.cancel_dialog.title')}
                    </DialogTitle>
                    <DialogContent sx={{ pt: 0 }}>
                        <DialogContentText sx={{ fontSize: 13 }}>
                            {t('connections.cancel_dialog.message')}
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setCancelOpen(false)}
                            sx={{ fontSize: 12, borderRadius: 1.5 }}
                        >
                            {t('connections.cancel_dialog.keep')}
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            color="error"
                            disabled={busy}
                            onClick={handleCancelConfirm}
                            sx={{ fontSize: 12, borderRadius: 1.5 }}
                        >
                            {t('connections.cancel_dialog.confirm')}
                        </Button>
                    </DialogActions>
                </Dialog>
            </>
        );
    }

    if (status === 'pending_received') {
        return null;
    }

    return (
        <>
            <IconButton
                size="small"
                disabled={busy}
                onClick={() => setRemoveOpen(true)}
                sx={{
                    color: 'text.disabled',
                    p: 0.25,
                    '&:hover': { color: 'error.main', bgcolor: 'transparent' },
                }}
            >
                <PersonRemoveAlt1Icon sx={{ fontSize: 14 }} />
            </IconButton>

            <Dialog
                open={removeOpen}
                onClose={() => setRemoveOpen(false)}
                PaperProps={{ sx: { borderRadius: 2, minWidth: 280 } }}
            >
                <DialogTitle sx={{ fontSize: 15, fontWeight: 700, pb: 1 }}>
                    {t('connections.remove_dialog.title')}
                </DialogTitle>
                <DialogContent sx={{ pt: 0 }}>
                    <DialogContentText sx={{ fontSize: 13 }}>
                        {t('connections.remove_dialog.message')}
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 2, pb: 2, gap: 1 }}>
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setRemoveOpen(false)}
                        sx={{ fontSize: 12, borderRadius: 1.5 }}
                    >
                        {t('connections.remove_dialog.keep')}
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="error"
                        disabled={busy}
                        onClick={handleRemoveConfirm}
                        sx={{ fontSize: 12, borderRadius: 1.5 }}
                    >
                        {t('connections.remove_dialog.confirm')}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
