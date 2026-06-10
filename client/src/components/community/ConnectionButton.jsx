import { useState } from 'react';
import { Button, Chip, Box } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import CheckIcon from '@mui/icons-material/Check';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import { useConnectionStatus, useConnectionActions } from '../../store/connections/connectionSelectors';
import { useUser } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';

export default function ConnectionButton({ targetUserId }) {
    const [busy, setBusy] = useState(false);
    const currentUser = useUser();
    const status = useConnectionStatus(targetUserId);
    const { sendRequest, acceptRequest, rejectRequest, removeConnection } = useConnectionActions();

    if (!targetUserId || targetUserId === currentUser?._id) return null;

    const handle = async (action) => {
        setBusy(true);
        try {
            await action();
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Action failed');
        } finally {
            setBusy(false);
        }
    };

    if (status === 'none') {
        return (
            <Button
                size="small"
                variant="outlined"
                startIcon={<PersonAddAlt1Icon sx={{ fontSize: '13px !important' }} />}
                disabled={busy}
                onClick={() => handle(() => sendRequest(targetUserId))}
                sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
            >
                Connect
            </Button>
        );
    }

    if (status === 'pending_sent') {
        return (
            <Chip
                icon={<HourglassEmptyIcon sx={{ fontSize: '12px !important' }} />}
                label="Pending"
                size="small"
                sx={{ fontSize: 10, height: 24, bgcolor: 'action.hover', cursor: 'default' }}
            />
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
                    Accept
                </Button>
                <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    disabled={busy}
                    onClick={() => handle(() => rejectRequest(targetUserId))}
                    sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
                >
                    Reject
                </Button>
            </Box>
        );
    }

    // connected
    return (
        <Chip
            icon={<CheckIcon sx={{ fontSize: '12px !important' }} />}
            label="Connected"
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
