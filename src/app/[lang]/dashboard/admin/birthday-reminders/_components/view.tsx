'use client';

import { useState } from 'react';
import { useSnackbar } from 'notistack';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { endpoints } from '@/utils/axios';
import Iconify from '@/components/iconify';
import { HOST_API } from '@/config-global';
import { RoleBasedGuard } from '@/auth/guard';
import { useTranslation } from '@/hooks/use-translation';
import { useSettingsContext } from '@/components/settings';
import { useCreateGenericMutation } from '@/hooks/user-generic-mutation';
import { BirthdayCheckReport, BirthdayCheckResponse } from '@/types/api';

export default function BirthdayRemindersView() {
  const settings = useSettingsContext();
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const { mutateAsync, isPending } = useCreateGenericMutation();

  const [catchUpDays, setCatchUpDays] = useState('7');
  const [maxAttempts, setMaxAttempts] = useState('3');
  const [report, setReport] = useState<BirthdayCheckReport | null>(null);

  const handleForceCheck = async () => {
    const days = Number.parseInt(catchUpDays, 10);
    const attempts = Number.parseInt(maxAttempts, 10);
    const params = new URLSearchParams({
      ...(Number.isFinite(days) ? { catchUpDays: String(days) } : {}),
      ...(Number.isFinite(attempts) ? { maxAttempts: String(attempts) } : {}),
    });

    try {
      const response = await mutateAsync<
        Record<string, never>,
        BirthdayCheckResponse
      >({
        payload: {},
        pEndpoint: `${HOST_API}${
          endpoints.admin.birthdayReminders.forceCheck
        }?${params.toString()}`,
        method: 'POST',
      });

      setReport(response.report);
      enqueueSnackbar(t('Birthday check executed successfully'), {
        variant: 'success',
      });
    } catch (error) {
      console.error(error);
      setReport(null);
      enqueueSnackbar(t('Error executing birthday check'), {
        variant: 'error',
      });
    }
  };

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <RoleBasedGuard hasContent roles={['admin']} sx={{ py: 10 }}>
        <Card>
          <Box sx={{ p: 3 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Iconify
                icon="tabler:cake"
                width={28}
                sx={{ color: 'primary.main' }}
              />
              <Typography variant="h5">{t('Birthday Reminders')}</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t(
                'Birthday emails are sent automatically every day at 08:00 (America/Costa Rica). Use this panel to run the check manually.'
              )}
            </Typography>
          </Box>

          <Divider />

          <Box sx={{ p: 3 }}>
            <Alert severity="info" sx={{ mb: 3 }}>
              {t(
                'The manual check includes a catch-up window for missed birthdays and retries failed sends.'
              )}
            </Alert>

            <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  type="number"
                  label={t('Catch-up days (0 = today only)')}
                  value={catchUpDays}
                  onChange={(event) => setCatchUpDays(event.target.value)}
                  inputProps={{ min: 0, max: 365 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  type="number"
                  label={t('Max send attempts')}
                  value={maxAttempts}
                  onChange={(event) => setMaxAttempts(event.target.value)}
                  inputProps={{ min: 1, max: 10 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleForceCheck}
                  disabled={isPending}
                  startIcon={
                    isPending ? (
                      <Iconify icon="svg-spinners:ring-resize" width={20} />
                    ) : (
                      <Iconify icon="tabler:cake" width={20} />
                    )
                  }
                >
                  {isPending
                    ? t('Running birthday check...')
                    : t('Run birthday check')}
                </Button>
              </Grid>
            </Grid>

            {report && (
              <Box sx={{ mt: 4 }}>
                <Divider sx={{ mb: 3 }} />
                <Typography variant="h6" gutterBottom>
                  {t('Last check result')}
                </Typography>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    color="default"
                    variant="outlined"
                    label={`${t('Evaluated')}: ${report.evaluated}`}
                  />
                  <Chip
                    color="success"
                    variant="outlined"
                    label={`${t('Sent')}: ${report.sent}`}
                  />
                  <Chip
                    color="error"
                    variant="outlined"
                    label={`${t('Failed')}: ${report.failed}`}
                  />
                  <Chip
                    color="warning"
                    variant="outlined"
                    label={`${t('Skipped')}: ${report.skipped}`}
                  />
                </Stack>

                {report.error && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {report.error}
                  </Alert>
                )}

                {report.details.length > 0 && (
                  <List dense sx={{ mt: 2 }}>
                    {report.details.map((detail, index) => (
                      <ListItem
                        key={`${detail.petId}-${index}`}
                        divider
                        secondaryAction={
                          <Chip
                            size="small"
                            color={
                              detail.status === 'sent'
                                ? 'success'
                                : detail.status === 'failed'
                                  ? 'error'
                                  : 'default'
                            }
                            label={detail.status}
                          />
                        }
                      >
                        <ListItemText
                          primary={`${detail.petName} · ${detail.ownerEmail}`}
                          secondary={[
                            `${t('Days since birthday')}: ${detail.daysSinceBirthday}`,
                            `${t('Attempts')}: ${detail.attempts}`,
                            detail.reason,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}

                <Typography variant="caption" color="text.secondary">
                  {t('Checked at')}:{' '}
                  {new Date(report.finishedAt).toLocaleString()}
                </Typography>
              </Box>
            )}
          </Box>
        </Card>
      </RoleBasedGuard>
    </Container>
  );
}
