import { useEffect, useState } from 'react';
import { Box, Avatar, Typography, TextField, IconButton, CircularProgress, Skeleton } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../../context/LanguageContext';
import { usePostComments, useCommunityActions } from '../../store/community/communitySelectors';
import { useUser } from '../../store/auth/authSelectors';
import toast from 'react-hot-toast';

export default function CommentSection({ postId }) {
    const theme = useTheme();
    const { t, isRTL } = useLanguage();
    const isDark = theme.palette.mode === 'dark';

    const [text, setText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const currentUser = useUser();
    const state = usePostComments(postId);
    const { fetchComments, addComment, deleteComment } = useCommunityActions();

    const docs = state?.docs || [];
    const loading = state?.loading ?? true;

    useEffect(() => {
        if (!state) fetchComments(postId);
    }, [postId]);

    const handleSend = async () => {
        if (!text.trim()) return;
        setSubmitting(true);
        try {
            await addComment(postId, text.trim());
            setText('');
        } catch {
            toast.error(t('community.comments.failed_add'));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (commentId) => {
        try {
            await deleteComment(postId, commentId);
        } catch {
            toast.error(t('community.comments.failed_delete'));
        }
    };

    return (
        <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
            {/* Comment input */}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1.5 }}>
                <Avatar
                    src={currentUser?.avatar || undefined}
                    sx={{ width: 28, height: 28, fontSize: '0.7rem', bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, flexShrink: 0 }}
                >
                    {currentUser?.fullName?.[0] || 'U'}
                </Avatar>
                <TextField
                    fullWidth
                    size="small"
                    placeholder={t('community.comments.placeholder')}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3, fontSize: 12 } }}
                />
                <IconButton
                    size="small"
                    color="primary"
                    onClick={handleSend}
                    disabled={!text.trim() || submitting}
                >
                    {submitting
                        ? <CircularProgress size={14} />
                        : <SendIcon sx={{ fontSize: 16, transform: isRTL ? 'scaleX(-1)' : 'none' }} />}
                </IconButton>
            </Box>

            {/* Comment list */}
            {loading && !docs.length ? (
                [1, 2].map((i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                        <Skeleton variant="circular" width={28} height={28} />
                        <Skeleton variant="rounded" width="80%" height={36} />
                    </Box>
                ))
            ) : docs.length === 0 ? (
                <Typography sx={{ fontSize: 11, color: 'text.disabled', textAlign: 'center', py: 1 }}>
                    {t('community.comments.no_comments')}
                </Typography>
            ) : (
                docs.map((comment) => (
                    <Box
                        key={comment._id}
                        sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'flex-start', '&:last-child': { mb: 0 } }}
                    >
                        <Avatar
                            src={comment.author?.avatar || undefined}
                            sx={{ width: 28, height: 28, fontSize: '0.7rem', bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 700, flexShrink: 0 }}
                        >
                            {comment.author?.fullName?.[0] || '?'}
                        </Avatar>
                        <Box
                            sx={{
                                flex: 1,
                                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
                                borderRadius: 2,
                                px: 1.25,
                                py: 0.75,
                            }}
                        >
                            <Typography sx={{ fontSize: 11, fontWeight: 700 }}>
                                {comment.author?.fullName || '?'}
                            </Typography>
                            <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.5 }}>
                                {comment.content}
                            </Typography>
                            <Typography sx={{ fontSize: 10, color: 'text.disabled', mt: 0.25 }}>
                                {comment.createdAtReadable}
                            </Typography>
                        </Box>
                        {comment.author?._id === currentUser?._id && (
                            <IconButton
                                size="small"
                                sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' }, mt: 0.25 }}
                                onClick={() => handleDelete(comment._id)}
                            >
                                <DeleteOutlinedIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                        )}
                    </Box>
                ))
            )}
        </Box>
    );
}
