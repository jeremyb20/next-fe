import Box from '@mui/material/Box';
import Switch from '@mui/material/Switch';
import { Theme, SxProps } from '@mui/material/styles';
import FormControlLabel from '@mui/material/FormControlLabel';
import TablePagination, {
  TablePaginationProps,
} from '@mui/material/TablePagination';

import { useTranslation } from '@/hooks/use-translation';

import { ROWS_PER_PAGE_OPTIONS } from '../filters/filter-constants';

// ----------------------------------------------------------------------

type Props = {
  dense?: boolean;
  onChangeDense?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  sx?: SxProps<Theme>;
};

export default function TablePaginationCustom({
  dense,
  onChangeDense,
  rowsPerPageOptions = ROWS_PER_PAGE_OPTIONS,
  sx,
  ...other
}: Props & TablePaginationProps) {
  const { t } = useTranslation();
  return (
    <Box sx={{ position: 'relative', ...sx }}>
      <TablePagination
        component="div"
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage={t('Rows per page')}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} ${t('of')} ${count}`
        }
        {...other}
        sx={{
          borderTopColor: 'transparent',
        }}
      />
      {onChangeDense && (
        <FormControlLabel
          label="Dense"
          control={<Switch checked={dense} onChange={onChangeDense} />}
          sx={{
            pl: 2,
            py: 1.5,
            top: 0,
            position: {
              sm: 'absolute',
            },
          }}
        />
      )}
    </Box>
  );
}
