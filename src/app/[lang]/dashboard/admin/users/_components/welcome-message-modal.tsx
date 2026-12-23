import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  Button,
  Box,
  Typography,
  Chip,
} from '@mui/material';

import { IUser } from '@/types/api';
import Iconify from '@/components/iconify';
import { fDate } from '@/utils/format-time';
import { useTranslation } from '@/hooks/use-translation';

type Props = {
  open: boolean;
  onClose: VoidFunction;
  currentUser: IUser;
};

function buildDefaultMessage(user: IUser): string {
  const name = user.profile?.name || user.email;
  const date = fDate(user.createdAt) || '';
  return `¡Hola ${name}! 👋\n\nBienvenido/a a PlaquitasCR 🐾\n\nTu cuenta ha sido registrada exitosamente el ${date}.\n\nTu ID de miembro es: *${user.memberId}*\n\nSi tienes alguna consulta o necesitas ayuda, no dudes en escribirnos. ¡Estamos aquí para ayudarte! 😊`;
}

export default function WelcomeMessageModal({ open, onClose, currentUser }: Props) {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (open) setMessage(buildDefaultMessage(currentUser));
  }, [open, currentUser]);

  const handleSendWhatsApp = () => {
    const phone = currentUser.profile?.phone?.replace(/\D/g, '');
    const encoded = encodeURIComponent(message);
    const url = phone
      ? `https://wa.me/${phone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
  };

  const hasPhone = !!currentUser.profile?.phone;

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { maxWidth: 560 } }}
    >
      <DialogTitle>
        {t('Welcome Message')}
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <Iconify icon="solar:close-circle-linear" width={24} height={24} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary">
            {t('To')}:
          </Typography>
          <Chip label={currentUser.email} size="small" variant="outlined" />
          {hasPhone ? (
            <Chip
              icon={<Iconify icon="ic:baseline-whatsapp" width={16} />}
              label={currentUser.profile.phone}
              size="small"
              color="success"
              variant="outlined"
            />
          ) : (
            <Chip
              label={t('No phone registered')}
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
        </Box>

        <TextField
          fullWidth
          multiline
          rows={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          label={t('Message')}
          inputProps={{ style: { fontSize: 13, lineHeight: 1.6 } }}
        />

        {!hasPhone && (
          <Typography variant="caption" color="warning.main" sx={{ mt: 1, display: 'block' }}>
            {t('No phone number found. WhatsApp will open without a pre-selected contact.')}
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined">
          {t('Cancel')}
        </Button>
        <Button
          variant="contained"
          color="success"
          disabled={!message.trim()}
          onClick={handleSendWhatsApp}
          startIcon={<Iconify icon="ic:baseline-whatsapp" />}
        >
          {t('Send via WhatsApp')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
