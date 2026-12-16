'use client';

import { useRef, useEffect } from 'react';
import Box, { BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { IProductItem } from '@/types/product';
import { useTranslation } from '@/hooks/use-translation';

import ProductItem from './product-item';
import { ProductItemSkeleton } from './product-skeleton';

// ----------------------------------------------------------------------

type Props = BoxProps & {
  products: IProductItem[];
  loading?: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
};

export default function ProductList({
  products,
  loading,
  hasMore,
  onLoadMore,
  ...other
}: Props) {
  const { t } = useTranslation();
  const loadingRef = useRef(false);

  useEffect(() => {
    loadingRef.current = !!loading;
  }, [loading]);

  useEffect(() => {
    if (!hasMore || !products.length) return;

    const handleScroll = () => {
      if (loadingRef.current || !hasMore) return;
      const scrolledTo = window.scrollY + window.innerHeight;
      const threshold = document.documentElement.scrollHeight - 300;
      if (scrolledTo >= threshold) {
        loadingRef.current = true;
        onLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, onLoadMore, products.length]);

  const renderSkeleton = (
    <>
      {[...Array(12)].map((_, index) => (
        <ProductItemSkeleton key={index} />
      ))}
    </>
  );

  return (
    <>
      <Box
        gap={{ xs: 1, sm: 3, md: 4, lg: 4 }}
        display="grid"
        gridTemplateColumns={{
          xs: 'repeat(2, 1fr)',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
          lg: 'repeat(4, 1fr)',
        }}
        {...other}
      >
        {products.map((product, index) => (
          <ProductItem key={index + product.sku} product={product} />
        ))}
        {loading && renderSkeleton}
      </Box>

      <Box sx={{ mt: 4, textAlign: 'center', minHeight: 40 }}>
        {loading && !products.length && <CircularProgress size={24} />}
        {!hasMore && products.length > 0 && (
          <Typography variant="body2" sx={{ color: 'text.disabled' }}>
            {t('No more products')}
          </Typography>
        )}
      </Box>
    </>
  );
}
