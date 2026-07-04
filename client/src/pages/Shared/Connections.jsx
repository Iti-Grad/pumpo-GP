import { useEffect, useState } from 'react';
import {
    Box, Typography, Tabs, Tab, Avatar, Button, CircularProgress,
    Card, CardContent, Chip, Grid
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import SendIcon from '@mui/icons-material/Send';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';
import MainLayout from '../../components/layout/MainLayout';
import { useLanguage } from '../../context/LanguageContext';
import { getGlowStripe } from '../../theme/glowStripe';
import { useConnections, usePendingRequests, useSentRequests, useConnectionsLoading, useConnectionActions } from '../../store/connections/connectionSelectors';
import toast from 'react-hot-toast';

function UserCard({ user, children }) {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Card
            sx={{
                ...getGlowStripe(isDark),
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
            }}
            elevation={0}
        >
            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                        src={user?.avatar || undefined}
                        sx={{ width: 40, height: 40, bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, flexShrink: 0 }}
                    >
                        {user?.fullName?.[0] || '?'}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {user?.fullName || '?'}
                        </Typography>
                    </Box>
                    {children}
                </Box>
            </CardContent>
        </Card>
    );
}

export default function Connections() {
    const [tab, setTab] = useState(0);
    const [busy, setBusy] = useState(null);

    const { t, isRTL } = useLanguage();
    const connections = useConnections();
    const pending = usePendingRequests();
    const sent = useSentRequests();
    const loading = useConnectionsLoading();
    const { fetchAll, acceptRequest, rejectRequest, cancelSentRequest, removeConnection } = useConnectionActions();

    useEffect(() => { fetchAll(); }, []);

    const handle = async (action, id) => {
        setBusy(id);
        try {
            await action();
        } catch (err) {
            toast.error(err?.response?.data?.message || t('connections.actions.action_failed'));
        } finally {
            setBusy(null);
        }
    };

    return (
        <MainLayout>
            <Box sx={{ maxWidth: 720, mx: 'auto', px: { xs: 1, sm: 2 }, py: 2 }}>
                <Typography sx={{ fontWeight: 800, fontSize: 20, mb: 2 }}>
                    {t('connections.title')}
                </Typography>

                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    sx={{ mb: 2, borderBottom: '1px solid', borderColor: 'divider' }}
                >
                    <Tab
                        icon={<PeopleIcon sx={{ fontSize: 16 }} />}
                        iconPosition="start"
                        label={`${t('connections.tabs.my_connections')}${connections.length ? ` (${connections.length})` : ''}`}
                        sx={{ fontSize: 12, minHeight: 40 }}
                    />
                    <Tab
                        icon={<PersonAddAlt1Icon sx={{ fontSize: 16 }} />}
                        iconPosition="start"
                        label={`${t('connections.tabs.pending')}${pending.length ? ` (${pending.length})` : ''}`}
                        sx={{ fontSize: 12, minHeight: 40 }}
                    />
                    <Tab
                        icon={<SendIcon sx={{ fontSize: 16, transform: isRTL ? 'scaleX(-1)' : 'none' }} />}
                        iconPosition="start"
                        label={`${t('connections.tabs.sent')}${sent.length ? ` (${sent.length})` : ''}`}
                        sx={{ fontSize: 12, minHeight: 40 }}
                    />
                </Tabs>

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress size={28} />
                    </Box>
                ) : (
                    <>
                        {/* My Connections */}
                        {tab === 0 && (
                            connections.length === 0 ? (
                                <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 4, fontSize: 13 }}>
                                    {t('connections.empty.connections')}
                                </Typography>
                            ) : (
                                <Grid container spacing={1.5}>
                                    {connections.map((c) => (
                                        <Grid item xs={12} sm={6} key={c._id}>
                                            <UserCard user={c.user}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color="error"
                                                    disabled={busy === c._id}
                                                    onClick={() => handle(() => removeConnection(c.user?._id), c._id)}
                                                    sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
                                                >
                                                    {t('connections.actions.remove')}
                                                </Button>
                                            </UserCard>
                                        </Grid>
                                    ))}
                                </Grid>
                            )
                        )}

                        {/* Pending (incoming) */}
                        {tab === 1 && (
                            pending.length === 0 ? (
                                <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 4, fontSize: 13 }}>
                                    {t('connections.empty.pending')}
                                </Typography>
                            ) : (
                                <Grid container spacing={1.5}>
                                    {pending.map((r) => (
                                        <Grid item xs={12} sm={6} key={r._id}>
                                            <UserCard user={r.requester}>
                                                <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        disabled={busy === r._id}
                                                        onClick={() => handle(() => acceptRequest(r.requester?._id), r._id)}
                                                        startIcon={<CheckIcon sx={{ fontSize: '12px !important' }} />}
                                                        sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
                                                    >
                                                        {t('connections.actions.accept')}
                                                    </Button>
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        color="error"
                                                        disabled={busy === r._id}
                                                        onClick={() => handle(() => rejectRequest(r.requester?._id), r._id)}
                                                        startIcon={<CloseIcon sx={{ fontSize: '12px !important' }} />}
                                                        sx={{ fontSize: 10, px: 1, py: 0.25, borderRadius: 2, height: 24, minWidth: 0 }}
                                                    >
                                                        {t('connections.actions.reject')}
                                                    </Button>
                                                </Box>
                                            </UserCard>
                                        </Grid>
                                    ))}
                                </Grid>
                            )
                        )}

                        {/* Sent */}
                        {tab === 2 && (
                            sent.length === 0 ? (
                                <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 4, fontSize: 13 }}>
                                    {t('connections.empty.sent')}
                                </Typography>
                            ) : (
                                <Grid container spacing={1.5}>
                                    {sent.map((r) => (
                                        <Grid item xs={12} sm={6} key={r._id}>
                                            <UserCard user={r.receiver}>
                                                <Chip
                                                    label={t('connections.actions.pending')}
                                                    size="small"
                                                    onDelete={() => handle(() => cancelSentRequest(r.receiver?._id), r._id)}
                                                    sx={{ fontSize: 10, height: 24, bgcolor: 'action.hover' }}
                                                />
                                            </UserCard>
                                        </Grid>
                                    ))}
                                </Grid>
                            )
                        )}
                    </>
                )}
            </Box>
        </MainLayout>
    );
}
