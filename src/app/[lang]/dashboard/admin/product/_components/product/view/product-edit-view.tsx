'use client';

import Container from '@mui/material/Container';

import { paths } from '@/routes/paths';
import { useGetProduct } from '@/api/product';
import { useTranslation } from '@/hooks/use-translation';
import { useSettingsContext } from '@/components/settings';
import CustomBreadcrumbs from '@/components/custom-breadcrumbs';

import ProductNewEditForm from '../product-new-edit-form';

// ----------------------------------------------------------------------

type Props = {
  productId: string;
};

export default function ProductEditView({ productId }: Props) {
  const settings = useSettingsContext();
  const { t } = useTranslation();

  const { product: currentProduct } = useGetProduct(productId);

  return (
    <Container maxWidth={settings.themeStretch ? false : 'lg'}>
      <CustomBreadcrumbs
        heading={`${t('Edit')} ${currentProduct ? currentProduct.name : ''}`}
        links={[
          { name: t('Dashboard'), href: paths.dashboard.root },
          {
            name: t('Product'),
            href: paths.dashboard.admin.product.root,
          },
          { name: currentProduct?.name },
        ]}
        sx={{
          mb: { xs: 3, md: 5 },
        }}
      />

      <ProductNewEditForm currentProduct={currentProduct} />
    </Container>
  );
}
