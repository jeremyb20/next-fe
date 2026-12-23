import { Dialog, IconButton, DialogTitle, DialogContent, Typography } from '@mui/material';

import { IUser } from '@/types/api';
import Iconify from '@/components/iconify';
import { useTranslation } from '@/hooks/use-translation';

import { PetRegistrationAdminForm } from '../forms/pet-registration-admin-form';

type Props = {
  open: boolean;
  onClose: VoidFunction;
  currentUser: IUser;
  refetch: () => void;
};

export default function RegisterPetByAdminModal({ currentUser, open, onClose, refetch }: Props) {
  const { t } = useTranslation();

  return (
    <Dialog
      fullWidth
      maxWidth={false}
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { maxWidth: 720 } }}
      scroll="paper"
    >
      <DialogTitle>
        {t('Add New Pet')}
        {currentUser?.email && (
          <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
            — {currentUser.email}
          </Typography>
        )}
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <Iconify icon="solar:close-circle-linear" width={24} height={24} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <PetRegistrationAdminForm
          targetUserId={currentUser.id}
          targetUserEmail={currentUser.email}
          onCancel={onClose}
          onSuccess={() => { refetch(); onClose(); }}
        />
      </DialogContent>
    </Dialog>
  );
}
