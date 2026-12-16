'use client';

import isEqual from 'lodash/isEqual';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useRef, useState, useEffect, useCallback } from 'react';

import { paths } from '@/routes/paths';
import { useBoolean } from '@/hooks/use-boolean';
import { useSearchProducts } from '@/api/product';
import { useDebounce } from '@/hooks/use-debounce';
import EmptyContent from '@/components/empty-content';
import { useTranslation } from '@/hooks/use-translation';
import { useSettingsContext } from '@/components/settings';
import { useAuthContext } from '@/auth/hooks/use-auth-context';
import { getSortOrder, getSortByField } from '@/utils/constants';
import {
  IProductItem,
  IProductFilters,
  IProductFilterValue,
} from '@/types/product';
import {
  UserQueryParams,
  useGetAllPublishedProducts,
} from '@/hooks/use-fetch-paginated';
import {
  PRODUCT_SORT_OPTIONS,
  PRODUCT_COLOR_OPTIONS,
  PRODUCT_GENDER_OPTIONS,
  PRODUCT_RATING_OPTIONS,
  PRODUCT_CATEGORY_GROUP_OPTIONS,
} from '@/_mock';

import ProductList from '../product-list';
import ProductSort from '../product-sort';
import CartIcon from '../common/cart-icon';
import ProductSearch from '../product-search';
import ProductFilters from '../product-filters';
import { useCheckoutContext } from '../../checkout/context';
import ProductFiltersResult from '../product-filters-result';

// ----------------------------------------------------------------------

const defaultFilters: IProductFilters = {
  gender: [],
  colors: [],
  rating: '',
  category: 'all',
  priceRange: [0, 200],
};

// ----------------------------------------------------------------------

export default function ProductShopView() {
  const { authenticated } = useAuthContext();
  const settings = useSettingsContext();
  const checkout = useCheckoutContext();
  const openFilters = useBoolean();
  const { t, mounted } = useTranslation();

  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery);
  const [filters, setFilters] = useState(defaultFilters);
  const [accumulatedProducts, setAccumulatedProducts] = useState<IProductItem[]>([]);
  const isFirstLoad = useRef(true);
  const hasLoadedOnce = useRef(false);
  const shouldResetRef = useRef(false);

  const [activeFilters, setActiveFilters] = useState<Partial<UserQueryParams>>({
    page: 1,
    limit: 12,
    sortBy: getSortByField('newest'),
    sortOrder: getSortOrder('newest'),
  });

  // Reset acumulado cuando cambia sort
  useEffect(() => {
    shouldResetRef.current = true;
    isFirstLoad.current = true;
    setActiveFilters((prev) => ({
      ...prev,
      sortBy: getSortByField(sortBy),
      sortOrder: getSortOrder(sortBy),
      page: 1,
    }));
  }, [sortBy]);

  // Reset acumulado cuando cambian filtros
  useEffect(() => {
    if (isFirstLoad.current) return;
    shouldResetRef.current = true;
    setActiveFilters((prev) => ({ ...prev, page: 1 }));
  }, [filters]);

  const { data: products, isLoading: productsLoading } =
    useGetAllPublishedProducts(activeFilters);

  // Acumular productos al recibir nueva página
  useEffect(() => {
    if (!products?.payload) return;
    hasLoadedOnce.current = true;
    if (shouldResetRef.current) {
      shouldResetRef.current = false;
      setAccumulatedProducts(products.payload);
      isFirstLoad.current = false;
    } else {
      setAccumulatedProducts((prev) => {
        const existingSkus = new Set(prev.map((p) => p.sku));
        const newItems = products.payload.filter((p) => !existingSkus.has(p.sku));
        return [...prev, ...newItems];
      });
    }
  }, [products?.payload]);

  const { searchResults, searchLoading } = useSearchProducts(debouncedQuery);

  const handleFilters = useCallback(
    (name: string, value: IProductFilterValue) => {
      setFilters((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const dataFiltered = applyFilter({
    inputData: accumulatedProducts,
    filters,
    sortBy,
  });

  const canReset = !isEqual(defaultFilters, filters);
  const notFound = !dataFiltered.length && canReset;

  const handleSortBy = useCallback((newValue: string) => {
    setSortBy(newValue);
  }, []);

  const handleLoadMore = useCallback(() => {
    setActiveFilters((prev) => ({ ...prev, page: (prev.page || 1) + 1 }));
  }, []);

  const hasMore =
    !!products?.pagination &&
    (activeFilters.page || 1) <
      Math.ceil(products.pagination.total / (activeFilters.limit || 12));

  const handleSearch = useCallback((inputValue: string) => {
    setSearchQuery(inputValue);
  }, []);

  const renderFilters = (
    <Stack
      spacing={3}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-end', sm: 'center' }}
      direction={{ xs: 'column', sm: 'row' }}
    >
      <ProductSearch
        query={debouncedQuery}
        results={searchResults}
        onSearch={handleSearch}
        loading={searchLoading}
        hrefItem={(productId: string) =>
          authenticated
            ? paths.dashboard.product.details(productId)
            : paths.product.details(productId)
        }
      />

      <Stack direction="row" spacing={1} flexShrink={0}>
        <ProductFilters
          open={openFilters.value}
          onOpen={openFilters.onTrue}
          onClose={openFilters.onFalse}
          filters={filters}
          onFilters={handleFilters}
          canReset={canReset}
          onResetFilters={handleResetFilters}
          colorOptions={PRODUCT_COLOR_OPTIONS}
          ratingOptions={PRODUCT_RATING_OPTIONS}
          genderOptions={PRODUCT_GENDER_OPTIONS}
          categoryOptions={[
            'all',
            ...PRODUCT_CATEGORY_GROUP_OPTIONS.flatMap((g) => g.classify),
          ]}
        />

        <ProductSort
          sort={sortBy}
          onSort={handleSortBy}
          sortOptions={PRODUCT_SORT_OPTIONS}
        />
      </Stack>
    </Stack>
  );

  const renderResults = (
    <ProductFiltersResult
      filters={filters}
      onFilters={handleFilters}
      canReset={canReset}
      onResetFilters={handleResetFilters}
      results={dataFiltered.length}
    />
  );

  const renderNotFound = (
    <EmptyContent filled title={t('No Data')} sx={{ py: 10 }} />
  );

  return (
    <Container maxWidth={settings.themeStretch ? false : 'lg'} sx={{ mb: 15 }}>
      {mounted && (
        <>
          <CartIcon totalItems={checkout.totalItems} />

          <Typography variant="h4" sx={{ my: { xs: 3, md: 5 } }}>
            {t('Pets Store')}
          </Typography>

          <Stack spacing={2.5} sx={{ mb: { xs: 3, md: 5 } }}>
            {renderFilters}
            {canReset && renderResults}
          </Stack>

          {(notFound || (accumulatedProducts.length === 0 && hasLoadedOnce.current)) && !productsLoading && renderNotFound}

          <ProductList
            products={dataFiltered}
            loading={productsLoading}
            hasMore={hasMore}
            onLoadMore={handleLoadMore}
          />
        </>
      )}
    </Container>
  );
}

// ----------------------------------------------------------------------

function applyFilter({
  inputData,
  filters,
  sortBy: _sortBy,
}: {
  inputData: IProductItem[];
  filters: IProductFilters;
  sortBy: string;
}) {
  const { gender, category, colors, priceRange, rating } = filters;

  const min = priceRange[0];
  const max = priceRange[1];

  // Nota: El sort ya viene del backend, este filtro es solo para filtros adicionales
  // que el backend no maneja (como colores, ratings, etc.)

  // FILTERS (solo los que no vienen del backend)
  if (gender.length) {
    inputData = inputData.filter((product) => gender.includes(product.gender));
  }

  if (category !== 'all') {
    inputData = inputData.filter((product) => product.category === category);
  }

  if (colors.length) {
    inputData = inputData.filter((product) =>
      product.colors.some((color) => colors.includes(color))
    );
  }

  if (min !== 0 || max !== 200) {
    inputData = inputData.filter(
      (product) => product.price >= min && product.price <= max
    );
  }

  if (rating) {
    inputData = inputData.filter((product) => {
      const convertRating = (value: string) => {
        if (value === 'up4Star') return 4;
        if (value === 'up3Star') return 3;
        if (value === 'up2Star') return 2;
        return 1;
      };
      return product.totalRatings > convertRating(rating);
    });
  }

  return inputData;
}
