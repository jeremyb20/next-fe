import * as Yup from 'yup';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import { useForm } from 'react-hook-form';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import { yupResolver } from '@hookform/resolvers/yup';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useMemo, useState, useEffect, useCallback } from 'react';

import { paths } from '@/routes/paths';
import { endpoints } from '@/utils/axios';
import { HOST_API } from '@/config-global';
import Iconify from '@/components/iconify';
import { useRouter } from '@/routes/hooks';
import useIPInfo from '@/hooks/use-ip-info';
import { IProductItem } from '@/types/product';
import { useCurrency } from '@/hooks/use-currency';
import { countries } from '@/assets/data/countries';
import { useSnackbar } from '@/components/snackbar';
import { useResponsive } from '@/hooks/use-responsive';
import { useTranslation } from '@/hooks/use-translation';
import { fCurrency, getLocaleCode } from '@/utils/format-number';
import { useCreateGenericMutation } from '@/hooks/user-generic-mutation';
import {
  getPhoneHelperText,
  getPhonePlaceholder,
  simplePhoneValidation,
} from '@/utils/phone-validation';
import {
  _tags,
  PRODUCT_SIZE_OPTIONS,
  PRODUCT_GENDER_OPTIONS,
  PRODUCT_COLOR_NAME_OPTIONS,
  PRODUCT_CATEGORY_GROUP_OPTIONS,
} from '@/_mock';
import FormProvider, {
  RHFSelect,
  RHFEditor,
  RHFUpload,
  RHFSwitch,
  RHFTextField,
  RHFMultiSelect,
  RHFAutocomplete,
  RHFMultiCheckbox,
} from '@/components/hook-form';

// ----------------------------------------------------------------------

type Props = {
  currentProduct?: IProductItem;
};

export default function ProductNewEditForm({ currentProduct }: Props) {
  const { mutateAsync } = useCreateGenericMutation();

  const { symbol } = getLocaleCode();

  const { formatCurrency } = useCurrency();

  const { enqueueSnackbar } = useSnackbar();

  const mdUp = useResponsive('up', 'md');

  const router = useRouter();

  const isEdit = Boolean(currentProduct);

  const [includeTaxes, setIncludeTaxes] = useState(false);

  const { ipData } = useIPInfo();

  const { t } = useTranslation();

  const NewProductSchema = Yup.object().shape({
    name: Yup.string().required(t('Name is required')),
    images: Yup.array().min(1, t('Images is required')),
    tags: Yup.array().min(2, t('Must have at least 2 tags')),
    category: Yup.string().required(t('Category is required')),
    price: Yup.number().moreThan(
      0,
      `${t('Price should not be')} ${fCurrency(0.0)}`
    ),
    priceSale: Yup.number().when('price', {
      is: (price: number) => price > 0,
      then: (schema) =>
        schema.max(
          Yup.ref('price'),
          t('Sale price should be less than regular price')
        ),
    }),
    description: Yup.string().required(t('Description is required')),
    publish: Yup.boolean().required(t('Publish status is required')),
    // not required
    taxes: Yup.number(),
    newLabel: Yup.object().shape({
      enabled: Yup.boolean(),
      content: Yup.string(),
    }),
    saleLabel: Yup.object().shape({
      enabled: Yup.boolean(),
      content: Yup.string(),
    }),
    country: Yup.string().required(t('Country is required')),
    sellerWhatsApp: Yup.string()
      .required(t('Seller WhatsApp is required'))
      .test(
        'valid-phone',
        t('Please enter a valid phone number for the selected country'),
        simplePhoneValidation
      ),
    sellerName: Yup.string().required(t('Seller Name is required')),
  });

  const defaultValues = useMemo(
    () => ({
      name: currentProduct?.name || '',
      description: currentProduct?.description || '',
      subDescription: currentProduct?.subDescription || '',
      images: currentProduct?.images || [],
      publish: currentProduct?.publish === 'published',
      code: currentProduct?.code || '',
      sku: currentProduct?.sku || '',
      price: currentProduct?.price || 0,
      quantity: currentProduct?.quantity || 0,
      priceSale: currentProduct?.priceSale || 0,
      tags: currentProduct?.tags || [],
      taxes: currentProduct?.taxes || 0,
      gender: currentProduct?.gender || '',
      category: currentProduct?.category || '',
      colors: currentProduct?.colors || [],
      sizes: currentProduct?.sizes || [],
      newLabel: currentProduct?.newLabel || { enabled: false, content: '' },
      saleLabel: currentProduct?.saleLabel || { enabled: false, content: '' },
      country: currentProduct?.country || ipData?.country || 'Costa Rica',
      sellerWhatsApp: currentProduct?.sellerWhatsApp || '',
      sellerName: currentProduct?.sellerName || '',
    }),
    [currentProduct, ipData]
  );

  const methods = useForm({
    resolver: yupResolver(NewProductSchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const values = watch();
  const watchCountry = watch('country');
  const sellerWhatsApp = watch('sellerWhatsApp');
  const price = watch('price');
  const priceSale = watch('priceSale');

  // Revalidar el teléfono cuando cambia el país
  useEffect(() => {
    if (sellerWhatsApp && watchCountry) {
      methods.trigger('sellerWhatsApp');
    }
  }, [watchCountry, sellerWhatsApp, methods]);

  // useEffect(() => {
  //   if (ipData?.country) {
  //     setValue('country', ipData.country, { shouldValidate: true });
  //   }
  // }, [ipData, setValue]);

  useEffect(() => {
    if (currentProduct) {
      reset(defaultValues);
    }
  }, [currentProduct, defaultValues, reset]);

  useEffect(() => {
    if (includeTaxes) {
      setValue('taxes', 0);
    } else {
      setValue('taxes', currentProduct?.taxes || 0);
    }
  }, [currentProduct?.taxes, includeTaxes, setValue]);

  const onSubmit = handleSubmit(async (formData) => {
    try {
      const { images, ...productData } = formData;
      const isPublish = formData.publish ? 'published' : 'draft';

      // Separar correctamente:
      const existingImages =
        images?.filter(
          (image): image is any =>
            typeof image === 'object' &&
            !(image instanceof File) &&
            image.imageURL // ← Solo imágenes con imageURL (ya subidas)
        ) || [];

      const newImageFiles =
        images?.filter(
          (image): image is File =>
            image instanceof File ||
            (typeof image === 'object' && image.preview && !image.imageURL) // ← Archivos nuevos con preview
        ) || [];

      console.log('🖼️ Nuevos archivos:', newImageFiles.length);
      console.log('📸 Imágenes existentes:', existingImages.length);

      if (isEdit) {
        // 🔄 MODO EDICIÓN
        if (newImageFiles.length > 0) {
          // Hay archivos nuevos + imágenes existentes
          await mutateAsync<IProductItem>({
            payload: {
              ...productData,
              publish: isPublish,
              id: currentProduct?.id,
              existingImages, // ← Imágenes ya subidas
              images: newImageFiles, // ← Archivos nuevos a subir
            } as unknown as IProductItem,
            pEndpoint: `${HOST_API}${endpoints.admin.product.updateProduct}`,
            method: 'PUT',
            isFormData: true,
          });
        } else {
          // Solo imágenes existentes (sin archivos nuevos)
          await mutateAsync<IProductItem>({
            payload: {
              ...productData,
              publish: isPublish,
              id: currentProduct?.id,
              existingImages, // ← Solo las existentes
              // images: [], // ← Array vacío para nuevos
            } as unknown as IProductItem,
            pEndpoint: `${HOST_API}${endpoints.admin.product.updateProduct}`,
            method: 'PUT',
            isFormData: false,
          });
        }
      } else {
        // 🆕 MODO CREACIÓN

        if (newImageFiles.length > 0) {
          await mutateAsync<IProductItem>({
            payload: {
              ...productData,
              // ELIMINAR existingImages: [] y enviar directamente
              publish: isPublish,
              images: newImageFiles,
            } as unknown as IProductItem,
            pEndpoint: `${HOST_API}${endpoints.admin.product.createProduct}`,
            method: 'POST',
            isFormData: true,
          });
        } else {
          await mutateAsync<IProductItem>({
            payload: {
              ...productData,
              publish: isPublish,
              // ELIMINAR existingImages: [] y images: []
            } as unknown as IProductItem,
            pEndpoint: `${HOST_API}${endpoints.admin.product.createProduct}`,
            method: 'POST',
            isFormData: false, // O true si siempre usas FormData
          });
        }
      }

      enqueueSnackbar(
        currentProduct ? t('Update success!') : t('Create success!')
      );
      router.push(paths.dashboard.admin.product.root);
    } catch (error) {
      console.error(error);
      const errorMessage =
        error instanceof Error ? error.message : t('Unknown error occurred');
      const errorDetails =
        error && typeof error === 'object' && 'errors' in error
          ? (error as any).errors?.join(', ')
          : errorMessage;

      enqueueSnackbar(
        `${t('Error')} ${isEdit ? t('updating') : t('creating')} ${t('product')}: ${errorDetails}`,
        {
          variant: 'error',
          autoHideDuration: 8000,
        }
      );
    }
  });

  const handleDrop = useCallback(
    (acceptedFiles: File[]) => {
      const files = values.images || [];

      const newFiles = acceptedFiles.map((file) =>
        Object.assign(file, {
          preview: URL.createObjectURL(file),
        })
      );

      setValue('images', [...files, ...newFiles], { shouldValidate: true });
    },
    [setValue, values.images]
  );

  const handleRemoveFile = useCallback(
    (inputFile: File | string | any) => {
      const currentImages = values.images || [];

      const filtered = currentImages.filter((file) => {
        // Función para obtener identificador único de cada archivo
        const getFileKey = (f: any): string => {
          if (typeof f === 'string') return f;
          return (
            f._id ||
            f.id ||
            f.image_id ||
            f.imageURL ||
            f.preview ||
            `${f.name}-${f.size}`
          );
        };

        return getFileKey(file) !== getFileKey(inputFile);
      });

      setValue('images', filtered);
    },
    [setValue, values.images]
  );

  const handleRemoveAllFiles = useCallback(() => {
    setValue('images', []);
  }, [setValue]);

  const handleChangeIncludeTaxes = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setIncludeTaxes(event.target.checked);
    },
    []
  );

  const renderDetails = (
    <>
      {mdUp && (
        <Grid size={{ md: 4 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            {t('Details')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('Title, short description, image...')}
          </Typography>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          {!mdUp && <CardHeader title={t('Details')} />}

          <Stack spacing={3} sx={{ p: 3 }}>
            <RHFTextField name="name" label={t('Product Name')} />

            <RHFTextField
              name="subDescription"
              label={t('Sub Description')}
              multiline
              rows={4}
            />

            <Stack spacing={1.5}>
              <Typography variant="subtitle2">{t('Content')}</Typography>
              <RHFEditor simple name="description" />
            </Stack>

            <Stack spacing={1.5}>
              <Typography variant="subtitle2">{t('Images')}</Typography>
              <RHFUpload
                multiple
                thumbnail
                name="images"
                maxSize={3145728}
                onDrop={handleDrop}
                onRemove={handleRemoveFile}
                onRemoveAll={handleRemoveAllFiles}
                onUpload={() => console.info('ON UPLOAD')}
              />
            </Stack>
          </Stack>
        </Card>
      </Grid>
    </>
  );

  const renderProperties = (
    <>
      {mdUp && (
        <Grid size={{ md: 4 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            {t('Properties')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('Additional functions and attributes...')}
          </Typography>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          {!mdUp && <CardHeader title={t('Properties')} />}

          <Stack spacing={3} sx={{ p: 3 }}>
            <Box
              columnGap={2}
              rowGap={3}
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(1, 1fr)',
                md: 'repeat(2, 1fr)',
              }}
            >
              <RHFTextField name="code" label={t('Product Code')} />

              <RHFTextField name="sku" label={t('Product SKU')} />

              <RHFTextField
                name="quantity"
                label={t('Quantity')}
                placeholder="0"
                type="number"
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <RHFSelect
                native
                name="category"
                label={t('Category')}
                slotProps={{ inputLabel: { shrink: true } }}
              >
                {PRODUCT_CATEGORY_GROUP_OPTIONS.map((category) => (
                  <optgroup key={category.group} label={t(category.group)}>
                    {category.classify.map((classify) => (
                      <option key={classify} value={classify}>
                        {t(classify)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </RHFSelect>

              <RHFMultiSelect
                checkbox
                name="colors"
                label={t('Colors')}
                options={PRODUCT_COLOR_NAME_OPTIONS.map((o) => ({
                  ...o,
                  label: t(o.label),
                }))}
              />

              <RHFMultiSelect
                checkbox
                name="sizes"
                label={t('Sizes')}
                options={PRODUCT_SIZE_OPTIONS.map((o) => ({
                  ...o,
                  label: t(o.label),
                }))}
              />
            </Box>

            <RHFAutocomplete
              name="tags"
              label={t('Tags')}
              placeholder="+ Tags"
              multiple
              freeSolo
              options={_tags.map((option) => t(option))}
              getOptionLabel={(option) => option}
              renderOption={(props, option) => (
                <li {...props} key={option}>
                  {option}
                </li>
              )}
              renderValue={(selected, getTagProps) =>
                selected.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option}
                    label={option}
                    size="small"
                    color="info"
                    variant="soft"
                  />
                ))
              }
            />

            <Stack spacing={1}>
              <Typography variant="subtitle2">{t('Gender')}</Typography>
              <RHFMultiCheckbox
                row
                name="gender"
                spacing={2}
                options={PRODUCT_GENDER_OPTIONS.map((o) => ({
                  ...o,
                  label: t(o.label),
                }))}
              />
            </Stack>

            <Divider sx={{ borderStyle: 'dashed' }} />

            <Stack direction="row" alignItems="center" spacing={3}>
              <RHFSwitch name="saleLabel.enabled" label={null} sx={{ m: 0 }} />
              <RHFTextField
                name="saleLabel.content"
                label={t('Sale Label')}
                fullWidth
                disabled={!values.saleLabel.enabled}
              />
            </Stack>

            <Stack direction="row" alignItems="center" spacing={3}>
              <RHFSwitch name="newLabel.enabled" label={null} sx={{ m: 0 }} />
              <RHFTextField
                name="newLabel.content"
                label={t('New Label')}
                fullWidth
                disabled={!values.newLabel.enabled}
              />
            </Stack>
          </Stack>
        </Card>
      </Grid>
    </>
  );

  const renderPricing = (
    <>
      {mdUp && (
        <Grid size={{ md: 4 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            {t('Pricing')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('Price related inputs')}
          </Typography>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          {!mdUp && <CardHeader title={t('Pricing')} />}

          <Stack spacing={3} sx={{ p: 3 }}>
            <RHFTextField
              name="price"
              label={t('Regular Price')}
              placeholder={formatCurrency(0.0)}
              type="number"
              slotProps={{ inputLabel: { shrink: true } }}
              // InputProps={{
              //   startAdornment: (
              //     <InputAdornment position="start">
              //       <Box component="span" sx={{ color: 'text.disabled' }}>
              //         {symbol}
              //       </Box>
              //     </InputAdornment>
              //   ),
              // }}
            />

            <RHFTextField
              name="priceSale"
              label={t('Sale Price')}
              placeholder={formatCurrency(0.0)}
              type="number"
              slotProps={{ inputLabel: { shrink: true } }}
              // InputProps={{
              //   startAdornment: (
              //     <InputAdornment position="start">
              //       <Box component="span" sx={{ color: 'text.disabled' }}>
              //         {symbol}
              //       </Box>
              //     </InputAdornment>
              //   ),
              // }}
            />

            <Stack
              direction="row"
              spacing={0.5}
              sx={{ typography: 'subtitle1' }}
            >
              <span>{t('Preview Price')}:</span>
              {price && (
                <Box
                  component="span"
                  sx={{
                    color: 'text.disabled',
                    textDecoration: 'line-through',
                  }}
                >
                  {symbol}
                  {price}
                </Box>
              )}
              {priceSale && (
                <Box component="span">
                  {symbol} {priceSale}
                </Box>
              )}
            </Stack>

            <FormControlLabel
              control={
                <Switch
                  checked={includeTaxes}
                  onChange={handleChangeIncludeTaxes}
                />
              }
              label={t('Price includes taxes')}
            />

            {!includeTaxes && (
              <RHFTextField
                name="taxes"
                label={t('Tax (%)')}
                placeholder="0.00"
                type="number"
                slotProps={{ inputLabel: { shrink: true } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Box component="span" sx={{ color: 'text.disabled' }}>
                        %
                      </Box>
                    </InputAdornment>
                  ),
                }}
              />
            )}
          </Stack>
        </Card>
      </Grid>
    </>
  );

  const renderSellerInformation = (
    <>
      {mdUp && (
        <Grid size={{ md: 4 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            {t('Seller Information')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('Details about the seller...')}
          </Typography>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          {!mdUp && <CardHeader title={t('Seller Information')} />}

          <Stack spacing={3} sx={{ p: 3 }}>
            {/* Aquí puedes agregar campos relacionados con la información del vendedor */}
            <Box
              rowGap={3}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
              }}
            >
              <RHFAutocomplete
                name="country"
                type="country"
                label={t('Country')}
                placeholder={t('Choose a country')}
                fullWidth
                options={countries.map((option) => option.label)}
                getOptionLabel={(option) => option}
              />
              <RHFTextField
                name="sellerWhatsApp"
                label="Phone Number"
                placeholder={getPhonePlaceholder(watchCountry, 'Phone number')}
                helperText={getPhoneHelperText(watchCountry, sellerWhatsApp, t)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Iconify
                          icon={`flag:${countries
                            .find(
                              (c) =>
                                c.label.toLowerCase() ===
                                watchCountry?.toLowerCase()
                            )
                            ?.code.toLowerCase()}-4x3`}
                        />
                        <Box>
                          (+
                          {`${
                            countries
                              .find(
                                (c) =>
                                  c.label.toLowerCase() ===
                                  watchCountry?.toLowerCase()
                              )
                              ?.phone.toLowerCase() || ''
                          }`}{' '}
                          )
                        </Box>
                      </Stack>
                    </InputAdornment>
                  ),
                }}
              />

              <RHFTextField name="sellerName" label={t('Seller Name')} />
            </Box>
          </Stack>
        </Card>
      </Grid>
    </>
  );

  const renderActions = (
    <>
      {mdUp && <Grid size={{ md: 4 }} />}
      <Grid
        size={{
          xs: 12,
          md: 8,
        }}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <RHFSwitch
          name="publish"
          label={t('Publish')}
          sx={{ flexGrow: 1, pl: 3 }}
          labelPlacement="start"
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          loading={isSubmitting}
        >
          {!currentProduct ? t('Create Product') : t('Save Changes')}
        </Button>
      </Grid>
    </>
  );

  return (
    <FormProvider methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        {renderDetails}

        {renderProperties}

        {renderPricing}

        {renderSellerInformation}

        {renderActions}
      </Grid>
    </FormProvider>
  );
}
