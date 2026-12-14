import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import Label from '@/components/label';
import Iconify from '@/components/iconify';
import { ICheckoutItem } from '@/types/checkout';
import { useCurrency } from '@/hooks/use-currency';
import { ColorPreview } from '@/components/color-utils';
import { useTranslation } from '@/hooks/use-translation';

import IncrementerButton from '../product/common/incrementer-button';

// ----------------------------------------------------------------------

type Props = {
  row: ICheckoutItem;
  onDelete: VoidFunction;
  onDecrease: VoidFunction;
  onIncrease: VoidFunction;
};

export default function CheckoutCartProduct({
  row,
  onDelete,
  onDecrease,
  onIncrease,
}: Props) {
  const { name, size, priceSale, colors, coverUrl, quantity, available } = row;
  const { formatCurrency } = useCurrency();
  const { t } = useTranslation();

  return (
    <TableRow>
      <TableCell sx={{ display: 'flex', alignItems: 'center' }}>
        <Avatar
          variant="rounded"
          alt={name}
          src={coverUrl}
          sx={{ width: 64, height: 64, mr: 2 }}
        />

        <Stack spacing={0.5}>
          <Typography noWrap variant="subtitle2" sx={{ maxWidth: 240 }}>
            {name}
          </Typography>

          <Stack
            direction="row"
            alignItems="center"
            sx={{ typography: 'body2', color: 'text.secondary' }}
          >
            {t('Size')}: <Label sx={{ ml: 0.5 }}> {t(size)} </Label>
            <Divider orientation="vertical" sx={{ mx: 1, height: 16 }} />
            <ColorPreview colors={colors} />
          </Stack>
        </Stack>
      </TableCell>

      <TableCell>{formatCurrency(priceSale)}</TableCell>

      <TableCell>
        <Box sx={{ width: 88, textAlign: 'right' }}>
          <IncrementerButton
            quantity={quantity}
            onDecrease={onDecrease}
            onIncrease={onIncrease}
            disabledDecrease={quantity <= 1}
            disabledIncrease={quantity >= available}
          />

          <Typography
            variant="caption"
            component="div"
            sx={{ color: 'text.secondary', mt: 1 }}
          >
            {t('available')}: {available}
          </Typography>
        </Box>
      </TableCell>

      <TableCell align="right">
        {formatCurrency(priceSale * quantity)}
      </TableCell>

      <TableCell align="right" sx={{ px: 1 }}>
        <IconButton onClick={onDelete}>
          <Iconify icon="solar:trash-bin-trash-bold" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
}
