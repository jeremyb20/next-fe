'use client';

import { m } from 'motion/react';
import Button from '@mui/material/Button';
import { Link, Stack } from '@mui/material';
import Typography from '@mui/material/Typography';

import CompactLayout from '@/layouts/compact';
import { RouterLink } from '@/routes/components';
import { useTranslation } from '@/hooks/use-translation';
import { EMAIL_SUPPORT, PHONE_SUPPORT } from '@/config-global';
import { SeverErrorIllustration } from '@/assets/illustrations';
import { varBounce, MotionContainer } from '@/components/animate';

// ----------------------------------------------------------------------

export default function Page500() {
  const WHATSAPP_NUMBER = PHONE_SUPPORT.replace(/\D/g, '');
  const { t } = useTranslation();
  return (
    <CompactLayout showHeader={false}>
      <MotionContainer>
        <m.div variants={varBounce().in}>
          <Typography variant="h3" sx={{ mb: 2 }}>
            {t('500 Internal Server Error')}
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <Typography sx={{ color: 'text.secondary' }}>
            {t('There was an error, please try again later.')}
          </Typography>
        </m.div>

        <m.div variants={varBounce().in}>
          <SeverErrorIllustration sx={{ height: 260, my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Button
          component={RouterLink}
          href="/"
          size="large"
          variant="contained"
        >
          {t('Go to Home')}
        </Button>

        <Stack mt={5}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block' }}
          >
            {t('You can also write to us directly at')}:{' '}
          </Typography>
          <Link
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: 'primary', fontWeight: 600 }}
          >
            {t('WhatsApp')} {PHONE_SUPPORT}
          </Link>{' '}
          /
          <Link
            sx={{ color: 'primary', fontWeight: 600 }}
            href={`mailto:${EMAIL_SUPPORT}`}
          >
            {EMAIL_SUPPORT}
          </Link>
        </Stack>
      </MotionContainer>
    </CompactLayout>
  );
}
