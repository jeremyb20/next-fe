'use client';

import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Container } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { SeoIllustration } from '@/assets/illustrations';
import { useTranslation } from '@/hooks/use-translation';
import { useManagerUser } from '@/hooks/use-manager-user';
import { processByMonthData } from '@/utils/chart-data-processor';
import { _appRelated, _appFeatured, _appInstalled } from '@/_mock';
import {
  useGetPetStats,
  useGetUserStats,
  useGetPetGrowth,
  useGetUserGrowth,
  useGetProductGrowth,
  useGetAdminProductStats,
} from '@/hooks/use-fetch';

import AppWidget from '../app-widget';
import AppWelcome from '../app-welcome';
import AppFeatured from '../app-featured';
import AppTopRelated from '../app-top-related';
import AppAreaInstalled from '../app-area-installed';
import AppWidgetSummary from '../app-widget-summary';
import AppCurrentDownload from '../app-current-download';
import AppTopInstalledCountries from '../app-top-installed-countries';

export default function OverviewAppAdmin() {
  const { user } = useManagerUser();
  const theme = useTheme();
  const { t } = useTranslation();

  const { data: userStats } = useGetUserStats();

  const { data: userGrowth } = useGetUserGrowth();

  const { data: userPetStats } = useGetPetStats();

  const { data: userPetGrowth } = useGetPetGrowth();

  const { data: adminProductStats } = useGetAdminProductStats();

  const { data: productGrowth } = useGetProductGrowth();

  // Procesar datos para gráficos
  const userChartData = processByMonthData(userStats?.byMonth, 6);
  const petChartData = processByMonthData(userPetStats?.byMonth, 6);
  const productChartData = processByMonthData(adminProductStats?.byMonth, 6);

  return (
    <Container>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <AppWelcome
            title={`${t('Welcome back')} 👋 \n ${user?.displayName}`}
            description={t(
              "If you are going to use a passage of Lorem Ipsum, you need to be sure there isn't anything."
            )}
            img={<SeoIllustration />}
            action={
              <Button variant="contained" color="primary">
                {t('Go Now')}
              </Button>
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppFeatured list={_appFeatured} />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppWidgetSummary
            title={t('Total Active Users')}
            subtitle={`${userGrowth?.newThisMonth || 0} ${t('new this month')}`}
            percent={userGrowth?.monthlyGrowth}
            total={userStats?.totalUsers || 0}
            chart={{
              series: userChartData.currentYearData.slice(-6), // Últimos 6 meses
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppWidgetSummary
            title={t('Total Pets Registered')}
            subtitle={`${userPetGrowth?.newThisMonth || 0} ${t('new this month')}`}
            percent={userPetGrowth?.monthlyGrowth}
            total={userPetStats?.totalPets || 0}
            chart={{
              colors: [theme.palette.info.light, theme.palette.info.main],
              series: petChartData.currentYearData.slice(-6),
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppWidgetSummary
            title={t('Total Products Registered')}
            subtitle={`${productGrowth?.newThisMonth || 0} ${t('new this month')}`}
            percent={productGrowth?.monthlyGrowth}
            total={adminProductStats?.totalProducts || 0}
            chart={{
              colors: [theme.palette.warning.light, theme.palette.warning.main],
              series: productChartData.currentYearData.slice(-6),
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {/* Gráfico de Usuarios */}
          <AppAreaInstalled
            title={t('User Registrations')}
            subheader={t('Last 6 months')}
            chart={{
              categories: userChartData.categories,
              series: [
                {
                  year: `${new Date().getFullYear()}`,
                  data: [
                    {
                      name: t('Users'),
                      data: userChartData.currentYearData,
                    },
                  ],
                },
                {
                  year: `${new Date().getFullYear() - 1}`,
                  data: [
                    {
                      name: t('Users'),
                      data: userChartData.lastYearData,
                    },
                  ],
                },
              ],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {/* Gráfico de Mascotas */}
          <AppAreaInstalled
            title={t('Pet Registrations')}
            subheader={t('Last 6 months')}
            chart={{
              categories: petChartData.categories,
              colors: [
                [theme.palette.info.light, theme.palette.info.main],
                [theme.palette.info.light, theme.palette.info.main],
              ],
              series: [
                {
                  year: `${new Date().getFullYear()}`,
                  data: [
                    {
                      name: t('Pets'),
                      data: petChartData.currentYearData,
                    },
                  ],
                },
                {
                  year: `${new Date().getFullYear() - 1}`,
                  data: [
                    {
                      name: t('Pets'),
                      data: petChartData.lastYearData,
                    },
                  ],
                },
              ],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {/* Gráfico de Productos */}
          <AppAreaInstalled
            title={t('Product Registrations')}
            subheader={t('Last 6 months')}
            chart={{
              categories: productChartData.categories,
              colors: [
                [theme.palette.warning.light, theme.palette.warning.main],
                [theme.palette.warning.light, theme.palette.warning.main],
              ],
              series: [
                {
                  year: `${new Date().getFullYear()}`,
                  data: [
                    {
                      name: t('Products'),
                      data: productChartData.currentYearData,
                    },
                  ],
                },
                {
                  year: `${new Date().getFullYear() - 1}`,
                  data: [
                    {
                      name: t('Products'),
                      data: productChartData.lastYearData,
                    },
                  ],
                },
              ],
            }}
          />
        </Grid>

        {/* Alternativa: Gráfico combinado */}
        <Grid size={{ xs: 12, md: 12, lg: 8 }}>
          <AppAreaInstalled
            title={t('All Registrations Comparison')}
            subheader={t('Current Year vs Last Year')}
            initialKey={t('Users')}
            chart={{
              categories: userChartData.categories,
              colors: [
                [theme.palette.primary.light, theme.palette.primary.main],
                [theme.palette.info.light, theme.palette.info.main],
                [theme.palette.warning.light, theme.palette.warning.main],
              ],
              series: [
                {
                  year: t('Users'),
                  data: [
                    {
                      name: t('Current Year'),
                      data: userChartData.currentYearData,
                    },
                    {
                      name: t('Last Year'),
                      data: userChartData.lastYearData,
                    },
                  ],
                },
                {
                  year: t('Pets'),
                  data: [
                    {
                      name: t('Current Year'),
                      data: petChartData.currentYearData,
                    },
                    {
                      name: t('Last Year'),
                      data: petChartData.lastYearData,
                    },
                  ],
                },
                {
                  year: t('Products'),
                  data: [
                    {
                      name: t('Current Year'),
                      data: productChartData.currentYearData,
                    },
                    {
                      name: t('Last Year'),
                      data: productChartData.lastYearData,
                    },
                  ],
                },
              ],
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <AppCurrentDownload
            title={t('All Registrations Comparison')}
            chart={{
              series: [
                {
                  label: t('Total Active Users'),
                  value: userStats?.totalUsers || 0,
                },
                {
                  label: t('Total Pets Registered'),
                  value: userPetStats?.totalPets || 0,
                },
                {
                  label: t('Total Products Registered'),
                  value: adminProductStats?.totalProducts || 0,
                },
              ],
            }}
          />
        </Grid>

        {/* <Grid xs={12} lg={8}>
        <AppNewInvoice
          title="New Invoice"
          tableData={_appInvoices}
          tableLabels={[
            { id: 'id', label: 'Invoice ID' },
            { id: 'category', label: 'Category' },
            { id: 'price', label: 'Price' },
            { id: 'status', label: 'Status' },
            { id: '' },
          ]}
        />
      </Grid> */}

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <AppTopRelated
            title={t('Products by Category')}
            list={
              adminProductStats?.byCategory?.map((cat: any) => ({
                id: cat._id,
                name: cat._id,
                system: cat._id,
                price: cat.avgPrice,
                rating: cat.count,
                review: cat.totalValue,
                coverUrl: `/assets/images/categories/${
                  cat._id?.toLowerCase() || 'default'
                }.jpg`,
              })) || _appRelated
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <AppTopInstalledCountries
            title={t('User Types Distribution')}
            list={
              userStats?.byType?.map((type: any) => ({
                id: type._id,
                name: type._id,
                android: type.count,
                windows: 0,
                apple: 0,
              })) || _appInstalled
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Stack spacing={2} direction="row">
            <AppWidget
              title={t('Stock Alert')}
              total={adminProductStats?.lowStock || 0}
              subtitle={t('Products with low stock')}
              icon="mdi:package-variant-alert"
              color="warning"
              chart={{
                series: adminProductStats?.totalProducts
                  ? Math.round(
                      ((adminProductStats.lowStock || 0) /
                        adminProductStats.totalProducts) *
                        100
                    )
                  : 0,
              }}
            />

            <AppWidget
              title={t('Out of Stock')}
              total={adminProductStats?.outOfStock || 0}
              subtitle={t('Products to restock')}
              icon="mdi:package-variant-remove"
              color="error"
              chart={{
                series: adminProductStats?.totalProducts
                  ? Math.round(
                      ((adminProductStats.outOfStock || 0) /
                        adminProductStats.totalProducts) *
                        100
                    )
                  : 0,
              }}
            />
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
