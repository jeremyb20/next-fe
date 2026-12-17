import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { useForm, Controller } from 'react-hook-form';
import { useEffect, useCallback, useState } from 'react';
import { formHelperTextClasses } from '@mui/material/FormHelperText';
import {
  EmailShareButton,
  TwitterShareButton,
  FacebookShareButton,
  WhatsappShareButton,
  TelegramShareButton,
} from 'react-share';

import Label from '@/components/label';
import { paths } from '@/routes/paths';
import { DOMAIN } from '@/config-global';
import { countries } from '@/assets/data';
import Iconify from '@/components/iconify';
import { useRouter } from '@/routes/hooks';
import { useAuthContext } from '@/auth/hooks';
import { IProductItem } from '@/types/product';
import { ICheckoutItem } from '@/types/checkout';
import { useCurrency } from '@/hooks/use-currency';
import { ColorPicker } from '@/components/color-utils';
import { fShortenNumber } from '@/utils/format-number';
import { useTranslation } from '@/hooks/use-translation';
import { inventoryStatusOptions } from '@/utils/constants';
import FormProvider, { RHFSelect } from '@/components/hook-form';

import IncrementerButton from './common/incrementer-button';

// ----------------------------------------------------------------------

type Props = {
  product: IProductItem;
  items?: ICheckoutItem[];
  disabledActions?: boolean;
  onGotoStep?: (step: number) => void;
  onAddCart?: (cartItem: ICheckoutItem) => void;
};

export default function ProductDetailsSummary({
  items,
  product,
  onAddCart,
  onGotoStep,
  disabledActions,
  ...other
}: Props) {
  const router = useRouter();

  const {
    id,
    name,
    sizes,
    price,
    coverUrl,
    colors,
    newLabel,
    available,
    priceSale,
    saleLabel,
    totalRatings,
    totalReviews,
    inventoryType,
    subDescription,
  } = product;

  const existProduct =
    !!items?.length && items.map((item) => item.id).includes(id);

  const isMaxQuantity =
    !!items?.length &&
    items.filter((item) => item.id === id).map((item) => item.quantity)[0] >=
      available;

  const defaultValues = {
    id,
    name,
    coverUrl,
    available,
    price,
    priceSale,
    colors: colors[0],
    size: sizes && sizes.length > 0 ? sizes[0] : '', // Always defined
    quantity: available < 1 ? 0 : 1,
  };

  const methods = useForm({
    defaultValues,
  });

  const { reset, watch, control, setValue, handleSubmit } = methods;

  const values = watch();

  const { authenticated } = useAuthContext();

  const { formatCurrency } = useCurrency();
  const { t, lng } = useTranslation();

  useEffect(() => {
    if (product) {
      reset(defaultValues);
    }
  }, [product]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (!existProduct) {
        onAddCart?.({
          ...data,
          colors: [values.colors],
          subTotal: data.price * data.quantity,
          priceSale: data.priceSale || 0,
        });
      }
      onGotoStep?.(0);
      router.push(
        authenticated
          ? paths.dashboard.product.checkout
          : paths.product.checkout
      );
    } catch (error) {
      console.error(error);
    }
  });

  const handleAddCart = useCallback(() => {
    try {
      onAddCart?.({
        ...values,
        colors: [values.colors],
        subTotal: values.price * values.quantity,
        priceSale: values.priceSale || 0,
      });
    } catch (error) {
      console.error(error);
    }
  }, [onAddCart, values]);

  const renderPrice = (
    <Box
      sx={{ typography: 'h5' }}
      itemProp="offers"
      itemScope
      itemType="https://schema.org/Offer"
    >
      <meta itemProp="priceCurrency" content="CRC" />
      <meta
        itemProp="availability"
        content={
          available > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock'
        }
      />
      {price && (
        <Box
          component="span"
          sx={{
            color: 'text.disabled',
            textDecoration: 'line-through',
            mr: 0.5,
          }}
        >
          {formatCurrency(price)}
        </Box>
      )}

      <span itemProp="price" content={String(priceSale || price)}>
        {priceSale && formatCurrency(priceSale)}
      </span>
    </Box>
  );

  const [shareAnchor, setShareAnchor] = useState<HTMLElement | null>(null);

  const renderShare = (
    <>
      <Link
        component="button"
        variant="subtitle2"
        onClick={(e) => {
          e.preventDefault();
          setShareAnchor(e.currentTarget);
        }}
        sx={{
          color: 'text.secondary',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        <Iconify icon="solar:share-bold" width={16} sx={{ mr: 1 }} />
        {t('Share')}
      </Link>

      <Popover
        open={Boolean(shareAnchor)}
        anchorEl={shareAnchor}
        onClose={() => setShareAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle2" align="center" sx={{ mb: 2 }}>
            {t('Share')}
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            {(
              [
                {
                  Component: FacebookShareButton,
                  platform: 'facebook',
                  props: { hashtag: `#${name}` },
                },
                {
                  Component: TwitterShareButton,
                  platform: 'twitter',
                  props: { title: name, hashtags: [name] },
                },
                {
                  Component: WhatsappShareButton,
                  platform: 'whatsapp',
                  props: { title: name, separator: ': ' },
                },
                {
                  Component: TelegramShareButton,
                  platform: 'telegram',
                  props: { title: name },
                },
                {
                  Component: EmailShareButton,
                  platform: 'email',
                  props: { subject: name, body: subDescription },
                },
              ] as const
            ).map(({ Component, platform, props }) => (
              <Stack key={platform} alignItems="center" spacing={0.5}>
                <Component
                  url={
                    typeof window !== 'undefined'
                      ? `${window.location.origin}/${lng}/product-page/${product.code}`
                      : ''
                  }
                  {...(props as any)}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      backgroundColor: {
                        facebook: '#1877F2',
                        twitter: '#000000',
                        whatsapp: '#25D366',
                        telegram: '#0088CC',
                        email: '#EA4335',
                      }[platform],
                    }}
                  >
                    <Iconify
                      icon={
                        {
                          facebook: 'eva:facebook-fill',
                          twitter: 'ri:twitter-x-fill',
                          whatsapp: 'ic:baseline-whatsapp',
                          telegram: 'ic:baseline-telegram',
                          email: 'ic:baseline-email',
                        }[platform]
                      }
                      width={24}
                    />
                  </Box>
                </Component>
                <Typography variant="caption">
                  {
                    {
                      facebook: 'Facebook',
                      twitter: 'X',
                      whatsapp: 'WhatsApp',
                      telegram: 'Telegram',
                      email: 'Email',
                    }[platform]
                  }
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
      </Popover>
    </>
  );

  const renderColorOptions = (
    <Stack direction="row">
      <Typography variant="subtitle2" component="span" sx={{ flexGrow: 1 }}>
        {t('Color')}
      </Typography>

      <Controller
        name="colors"
        control={control}
        render={({ field }) => (
          <ColorPicker
            colors={colors}
            selected={field.value}
            onSelectColor={(color) => field.onChange(color as string)}
            limit={4}
          />
        )}
      />
    </Stack>
  );

  const renderSizeOptions = (
    <Stack direction="row">
      <Typography variant="subtitle2" component="span" sx={{ flexGrow: 1 }}>
        {t('Size')}
      </Typography>

      <RHFSelect
        name="size"
        size="small"
        label={t('Size')}
        helperText={
          <Link underline="always" color="textPrimary">
            {t('Size Chart')}
          </Link>
        }
        sx={{
          maxWidth: 120,
          [`& .${formHelperTextClasses.root}`]: {
            mx: 0,
            mt: 1,
            textAlign: 'right',
          },
        }}
      >
        {sizes.map((size) => (
          <MenuItem key={size} value={size} aria-label={t(size)}>
            {t(size)}
          </MenuItem>
        ))}
      </RHFSelect>
    </Stack>
  );

  const renderQuantity = (
    <Stack direction="row">
      <Typography variant="subtitle2" component="span" sx={{ flexGrow: 1 }}>
        {t('Quantity')}
      </Typography>

      <Stack spacing={1}>
        <IncrementerButton
          name="quantity"
          quantity={values.quantity}
          disabledDecrease={values.quantity <= 1}
          disabledIncrease={values.quantity >= available}
          onIncrease={() => setValue('quantity', values.quantity + 1)}
          onDecrease={() => setValue('quantity', values.quantity - 1)}
        />

        <Typography
          variant="caption"
          component="div"
          sx={{ textAlign: 'right' }}
        >
          {t('Available')}: {available}
        </Typography>
      </Stack>
    </Stack>
  );

  const renderActions = (
    <Stack direction="row" spacing={2}>
      <Button
        fullWidth
        disabled={isMaxQuantity || disabledActions}
        size="large"
        color="warning"
        variant="contained"
        startIcon={<Iconify icon="solar:cart-plus-bold" width={24} />}
        onClick={handleAddCart}
        sx={{ whiteSpace: 'nowrap' }}
      >
        {t('Add to Cart')}
      </Button>

      <Button
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        disabled={disabledActions || !authenticated}
      >
        {t('Buy Now')}
      </Button>
    </Stack>
  );

  const renderSubDescription = (
    <Typography
      variant="body2"
      sx={{ color: 'text.secondary' }}
      itemProp="description"
    >
      {subDescription}
    </Typography>
  );

  const renderRating = (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        color: 'text.disabled',
        typography: 'body2',
      }}
      itemProp="aggregateRating"
      itemScope
      itemType="https://schema.org/AggregateRating"
    >
      <meta itemProp="ratingValue" content={String(totalRatings)} />
      <meta itemProp="reviewCount" content={String(totalReviews)} />
      <Rating
        size="small"
        value={totalRatings}
        precision={0.1}
        readOnly
        sx={{ mr: 1 }}
      />
      {`(${fShortenNumber(totalReviews)} ${t('reviews')})`}
    </Stack>
  );

  const renderLabels = (newLabel.enabled || saleLabel.enabled) && (
    <Stack direction="row" alignItems="center" spacing={1}>
      {newLabel.enabled && <Label color="info">{newLabel.content}</Label>}
      {saleLabel.enabled && <Label color="error">{saleLabel.content}</Label>}
    </Stack>
  );

  const renderInventoryType = (
    <Box
      component="span"
      sx={{
        typography: 'overline',
        color:
          (inventoryType === 'out of stock' && 'error.main') ||
          (inventoryType === 'low stock' && 'warning.main') ||
          'success.main',
      }}
    >
      {t(
        inventoryStatusOptions.find((option) => option.value === inventoryType)
          ?.label || 'Unknown'
      )}
    </Box>
  );
  const renderWhatsAppButton = () => (
    <Button
      fullWidth
      size="large"
      color="success"
      variant="contained"
      startIcon={<Iconify icon="ic:baseline-whatsapp" width={24} />}
      onClick={() => {
        const countrieCode = countries.find(
          (country) => country.label === product.country
        )?.phone;
        const sellerPhone =
          `+${countrieCode}${product.sellerWhatsApp}` || '+50670160434';

        // Mensaje base
        let message = `*${t('PRODUCT INQUIRY')}*\n\n`;
        const shareUrl = `${DOMAIN}/${lng}/product-page/${product.code}`;

        // Información básica
        message += `*${t('Product')}:* ${product.name}\n`;
        message += `*${t('Reference ID')}: ${product.productId}\n\n`;
        message += `*${t('Price')}:* ${formatCurrency(product.priceSale)}\n`;
        if (product.inventoryType) {
          message += `*${t('Availability')}:* ${t(
            inventoryStatusOptions.find(
              (option) => option.value === inventoryType
            )?.label || 'Unknown'
          )}\n`;
        }

        // Especificaciones seleccionadas
        message += `\n*${t('My selections')}:*\n`;
        message += `• ${t('Size')}: ${t(values.size)}\n`;
        message += `• ${t('Quantity')}: ${values.quantity}\n`;

        // Enlace a la página y imagen
        message += `\n*${t('Links')}:*\n`;
        message += `• ${t('Product link')}: ${shareUrl}\n`;

        // Pregunta final
        message += `\n${t('Could you confirm if it is available with these characteristics?')}`;

        const whatsappUrl = `https://wa.me/${sellerPhone}?text=${encodeURIComponent(
          message
        )}`;
        window.open(whatsappUrl, '_blank');
      }}
      sx={{
        backgroundColor: '#25D366',
        color: '#000000',
        '&:hover': {
          backgroundColor: '#1DA851',
        },
        mt: 1,
      }}
    >
      {t('Inquire about product via WhatsApp')}
    </Button>
  );
  return (
    <FormProvider methods={methods} onSubmit={onSubmit}>
      <Stack
        spacing={3}
        sx={{ pt: 3 }}
        component="article"
        itemScope
        itemType="https://schema.org/Product"
        {...other}
      >
        <Stack spacing={2} alignItems="flex-start">
          {renderLabels}

          {renderInventoryType}

          <Typography variant="h5" component="h1" itemProp="name">
            {name}
          </Typography>

          {renderRating}

          {renderPrice}

          {renderSubDescription}
        </Stack>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {renderColorOptions}

        {renderSizeOptions}

        {renderQuantity}

        <Divider sx={{ borderStyle: 'dashed' }} />

        {renderActions}

        {renderWhatsAppButton()}

        {renderShare}
      </Stack>
    </FormProvider>
  );
}
