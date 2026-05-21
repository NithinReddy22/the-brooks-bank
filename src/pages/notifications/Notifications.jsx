// src/pages/notifications/Notifications.jsx — MUI

import { useEffect, useState } from 'react';
import { collection, query, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import {
  Box, Typography, Button, List, ListItem, ListItemAvatar,
  ListItemText, Avatar, Divider, Chip, Paper,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import CheckCircleIcon   from '@mui/icons-material/CheckCircle';
import CancelIcon        from '@mui/icons-material/Cancel';
import InfoIcon          from '@mui/icons-material/Info';
import DoneAllIcon       from '@mui/icons-material/DoneAll';
import { privateDb } from '../../config/firebasePrivate';
import { timeAgo } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/ui';

const TYPE_CONFIG = {
  incoming_transfer:  { Icon: ArrowDownwardIcon, color: 'success' },
  transfer_completed: { Icon: CheckCircleIcon,   color: 'primary' },
  transfer_failed:    { Icon: CancelIcon,        color: 'error' },
  default:            { Icon: InfoIcon,           color: 'default' },
};

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    const q     = query(collection(privateDb, 'notifications'));
    const unsub = onSnapshot(q, snap => {
      setNotifications(
        snap.docs.map(d => ({ id: d.id, ...d.data() }))
          .sort((a,b) => (b.createdAt?.toMillis?.()??0)-(a.createdAt?.toMillis?.()??0))
      );
      setLoading(false);
    });
    return unsub;
  }, []);

  const unread     = notifications.filter(n => !n.isRead);
  const markAllRead= async () => Promise.all(unread.map(n => updateDoc(doc(privateDb,'notifications',n.id),{isRead:true})));
  const markOne    = async (id) => updateDoc(doc(privateDb,'notifications',id),{isRead:true});

  if (loading) return <LoadingSpinner message="Loading notifications…" />;

  return (
    <Box sx={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <NotificationsIcon /> Notifications
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {unread.length > 0 ? `${unread.length} unread` : 'All caught up!'}
          </Typography>
        </Box>
        {unread.length > 0 && (
          <Button startIcon={<DoneAllIcon />} size="small" onClick={markAllRead}>Mark all read</Button>
        )}
      </Box>

      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        {notifications.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
            <NotificationsIcon sx={{ fontSize: 40, opacity: 0.3, mb: 1 }} />
            <Typography variant="body2">No notifications yet.</Typography>
          </Box>
        ) : (
          <List disablePadding>
            {notifications.map((n, i) => {
              const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.default;
              return (
                <Box key={n.id}>
                  <ListItem
                    alignItems="flex-start"
                    sx={{ bgcolor: !n.isRead ? 'primary.light' : 'transparent', cursor: !n.isRead ? 'pointer' : 'default', px: 2, py: 1.5 }}
                    onClick={() => !n.isRead && markOne(n.id)}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: `${cfg.color}.light`, width: 38, height: 38 }}>
                        <cfg.Icon sx={{ color: `${cfg.color}.main`, fontSize: 20 }} />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            {n.type?.replace(/_/g, ' ')}
                          </Typography>
                          {!n.isRead && <Chip size="small" label="New" color="primary" sx={{ height: 16, fontSize: 10 }} />}
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography variant="body2" color={!n.isRead ? 'text.primary' : 'text.secondary'} fontWeight={!n.isRead ? 500 : 400}>
                            {n.message}
                          </Typography>
                          {n.relatedTxnId && (
                            <Typography variant="caption" fontFamily="monospace" color="text.disabled">
                              TXN: {n.relatedTxnId.slice(0,16)}…
                            </Typography>
                          )}
                        </>
                      }
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0, ml: 1, mt: 0.5 }}>
                      {timeAgo(n.createdAt)}
                    </Typography>
                  </ListItem>
                  {i < notifications.length - 1 && <Divider />}
                </Box>
              );
            })}
          </List>
        )}
      </Paper>
    </Box>
  );
};
