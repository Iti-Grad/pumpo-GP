import { useState } from 'react';
import {
    Button, Chip, Box,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import CheckIcon from '@mui/icons-material/Check';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useLanguage } from '../../context/LanguageContext';
import { useConnectionStatus, useConnectionActions } from '../../store/connections/connectionSelectors';
import { useUser } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';

export default function ConnectionButton({ targetUserId }) {
    const [busy, setBusy] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const { t, isRTL } = useLanguage();
    const iconRTL = isRTL ? { '& .MuiButton-startIcon': { marginLeft: '8px', marginRight: '-2px' } } : {};
    const currentUser = useUser();
    const status = useConnectionStatus(targetUserId);
    const { sendRequest, acceptRequest, rejectRequest, cancelSentRequest, removeConnection } = useConnectionActions();

    if (!targetUserId || targetUserId?.toString() === currentUser?._id?.toString()) return null;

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
        return (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Button
                    size="small"
                    variant="contained"
                    disabled={busy}
                    onClick={() => handle(() => acceptRequest(targetUserId))}
                    sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
                >
                    {t('connections.actions.accept')}
                </Button>
                <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    disabled={busy}
                    onClick={() => handle(() => rejectRequest(targetUserId))}
                    sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
                >
                    {t('connections.actions.reject')}
                </Button>
            </Box>
        );
    }

    return (
        <Chip
            icon={<CheckIcon sx={{ fontSize: '12px !important' }} />}
            label={t('connections.actions.connected')}
            size="small"
            onDelete={() => handle(() => removeConnection(targetUserId))}
            sx={{
                fontSize: 10,
                height: 24,
                bgcolor: 'action.selected',
                '& .MuiChip-deleteIcon': { fontSize: 13 },
            }}
        />
    );
}
