import Button from '@mui/material/Button';
import { Theme, SxProps } from '@mui/material/styles';

import { PATH_AFTER_LOGIN } from '@/config-global';
import { useTranslation } from '@/hooks/use-translation';
import RouterLink from '@/routes/components/router-link';

type Props = {
  sx?: SxProps<Theme>;
};

export default function LoginButton({ sx }: Props) {
  const { t, mounted } = useTranslation();
  return (
    <>
      {mounted ? (
        <Button
          component={RouterLink}
          href={PATH_AFTER_LOGIN}
          passHref
          variant="outlined"
          sx={{ mr: 1, ...sx }}
        >
          <span>{t('Sign In')}</span>
        </Button>
      ) : (
        <></>
      )}
    </>
  );
}
