// import { Metadata } from 'next';
// import { notFound } from 'next/navigation';

// import { endpoints } from '@/utils/axios';
// import { IProductItem } from '@/types/product';
// import { DOMAIN, HOST_API } from '@/config-global';
// import { ProductShopDetailsView } from '@/sections/product/view';

// export const revalidate = 3600;

// interface ProductApiResponse {
//   success: boolean;
//   message?: string;
//   payload?: IProductItem;
// }

// type Props = {
//   params: Promise<{
//     lang?: string;
//     code: string;
//   }>;
// };

// async function getProductData(code: string): Promise<ProductApiResponse> {
//   try {
//     const url = `${HOST_API}${endpoints.petsmarket.getProductPublishedByCode}?code=${encodeURIComponent(code)}`;
//     const response = await fetch(url, {
//       next: { revalidate: 3600 },
//       headers: { 'Content-Type': 'application/json' },
//     });

//     if (!response.ok) {
//       if (response.status === 404) {
//         return { success: false, message: 'Producto no encontrado' };
//       }
//       return { success: false, message: `HTTP error ${response.status}` };
//     }

//     return await response.json();
//   } catch (error) {
//     console.error('Error fetching product data:', error);
//     return { success: false, message: 'Error al conectar con el servidor' };
//   }
// }

// export async function generateMetadata({ params }: Props): Promise<Metadata> {
//   const { lang, code } = await params;
//   const language = lang?.toLowerCase() === 'en' ? 'en' : 'es';

//   const data = await getProductData(code);
//   const canonicalUrl = `${DOMAIN}/${language}/product-page/${code}`;

//   if (!data.success || !data.payload) {
//     return {
//       title:
//         language === 'en'
//           ? 'Product not found | Plaquitas CR'
//           : 'Producto no encontrado | Plaquitas CR',
//       description:
//         language === 'en'
//           ? 'The requested product was not found.'
//           : 'El producto solicitado no fue encontrado.',
//       metadataBase: new URL(DOMAIN),
//       alternates: { canonical: canonicalUrl },
//       robots: { index: false, follow: true },
//     };
//   }

//   const product = data.payload;
//   const price = Number(product.price) || 0;
//   const priceFormatted = `₡${price.toFixed(0)}`;
//   const baseTitle = `${product.name} | Plaquitas CR`;
//   const description =
//     product.subDescription ||
//     product.description?.replace(/<[^>]*>/g, '').trim() ||
//     (language === 'en'
//       ? `Buy ${product.name} for only ${priceFormatted}.`
//       : `Compra ${product.name} por solo ${priceFormatted}.`);
//   const imageUrl = product.coverUrl;

//   return {
//     title: baseTitle,
//     description,
//     metadataBase: new URL(DOMAIN),
//     alternates: { canonical: canonicalUrl },
//     openGraph: {
//       title: baseTitle,
//       description,
//       images: imageUrl
//         ? [{ url: imageUrl, width: 1200, height: 630, alt: product.name }]
//         : undefined,
//       type: 'website',
//       url: canonicalUrl,
//       siteName: 'Plaquitas CR',
//     },
//     twitter: {
//       card: 'summary_large_image',
//       title: baseTitle,
//       description,
//       images: imageUrl ? [imageUrl] : undefined,
//     },
//     robots: { index: true, follow: true },
//     other: {
//       'og:price:amount': price.toFixed(2),
//       'og:price:currency': 'CRC',
//       'product:availability':
//         (Number(product.available) || 0) > 0 ? 'InStock' : 'OutOfStock',
//       'product:condition': 'new',
//       'product:brand': 'Plaquitas CR',
//     },
//   };
// }

// export default async function ProductDetailsPage({ params }: Props) {
//   const { code } = await params;
//   const data = await getProductData(code);

//   if (data.success && data.payload) {
//     const firstImage = data.payload.images?.[0]?.imageURL;

//     return (
//       <>
//         {/* Preload explícito en el HTML inicial */}
//         {firstImage && (
//           <link
//             rel="preload"
//             href={firstImage}
//             as="image"
//             fetchPriority="high"
//           />
//         )}
//         <ProductShopDetailsView id={code} product={data.payload} />
//       </>
//     );
//   }

//   notFound();
// }
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { endpoints } from '@/utils/axios';
import { IProductItem } from '@/types/product';
import { DOMAIN, HOST_API } from '@/config-global';
import { ProductShopDetailsView } from '@/sections/product/view';

export const revalidate = 3600;

interface ProductApiResponse {
  success: boolean;
  message?: string;
  payload?: IProductItem;
}

type Props = {
  params: Promise<{
    lang?: string;
    code: string;
  }>;
};

async function getProductData(code: string): Promise<ProductApiResponse> {
  try {
    const url = `${HOST_API}${endpoints.petsmarket.getProductPublishedByCode}?code=${encodeURIComponent(code)}`;
    const response = await fetch(url, {
      next: { revalidate: 3600 },
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return { success: false, message: 'Producto no encontrado' };
      }
      return { success: false, message: `HTTP error ${response.status}` };
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching product data:', error);
    return { success: false, message: 'Error al conectar con el servidor' };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, code } = await params;
  const language = lang?.toLowerCase() === 'en' ? 'en' : 'es';
  const baseUrl = DOMAIN.replace(/\/$/, '');

  const data = await getProductData(code);
  const canonicalUrl = `${baseUrl}/${language}/product-page/${code}`;

  if (!data.success || !data.payload) {
    return {
      title:
        language === 'en'
          ? 'Product not found | Plaquitas CR'
          : 'Producto no encontrado | Plaquitas CR',
      description:
        language === 'en'
          ? 'The requested product was not found.'
          : 'El producto solicitado no fue encontrado.',
      metadataBase: new URL(baseUrl),
      alternates: { canonical: canonicalUrl },
      robots: { index: false, follow: true },
    };
  }

  const product = data.payload;
  const regularPrice = Number(product.price) || 0;
  const salePrice = Number(product.priceSale) || 0;
  const finalPrice =
    salePrice > 0 && salePrice < regularPrice ? salePrice : regularPrice;

  const priceFormatted = `₡${finalPrice.toFixed(0)}`;
  const baseTitle = `${product.name} | Plaquitas CR`;
  const description =
    product.subDescription?.trim() ||
    product.description
      ?.replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() ||
    (language === 'en'
      ? `Buy ${product.name} for only ${priceFormatted}.`
      : `Compra ${product.name} por solo ${priceFormatted}.`);
  const imageUrl = product.coverUrl;

  return {
    title: baseTitle,
    description,
    metadataBase: new URL(baseUrl),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: baseTitle,
      description,
      images: imageUrl
        ? [{ url: imageUrl, width: 1200, height: 630, alt: product.name }]
        : undefined,
      type: 'website',
      url: canonicalUrl,
      siteName: 'Plaquitas CR',
    },
    twitter: {
      card: 'summary_large_image',
      title: baseTitle,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
    robots: { index: true, follow: true },
    other: {
      'og:price:amount': finalPrice.toFixed(2),
      'og:price:currency': 'CRC',
      'product:availability':
        (Number(product.available) || 0) > 0 ? 'InStock' : 'OutOfStock',
      'product:condition': 'new',
      'product:brand': product.sellerName || 'Plaquitas CR',
    },
  };
}

export default async function ProductDetailsPage({ params }: Props) {
  const { lang, code } = await params;
  const language = lang?.toLowerCase() === 'en' ? 'en' : 'es';
  const baseUrl = DOMAIN.replace(/\/$/, '');

  const data = await getProductData(code);

  if (data.success && data.payload) {
    const product = data.payload;
    const firstImage = product.images?.[0]?.imageURL || product.coverUrl;

    // Preparación de datos para Schema.org JSON-LD
    const galleryUrls = Array.isArray(product.images)
      ? product.images.map((img) => img.imageURL).filter(Boolean)
      : [];

    const allImages = Array.from(
      new Set(
        [product.coverUrl, ...galleryUrls].filter(
          (url): url is string =>
            typeof url === 'string' && url.startsWith('http')
        )
      )
    );

    const regularPrice = Number(product.price) || 0;
    const salePrice = Number(product.priceSale) || 0;
    const finalPrice =
      salePrice > 0 && salePrice < regularPrice ? salePrice : regularPrice;

    const cleanDescription =
      product.subDescription?.trim() ||
      product.description
        ?.replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() ||
      product.name;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: allImages,
      description: cleanDescription,
      sku: product.sku || product.code,
      brand: {
        '@type': 'Brand',
        name: product.sellerName || 'Plaquitas CR',
      },
      offers: {
        '@type': 'Offer',
        url: `${baseUrl}/${language}/product-page/${product.code}`,
        priceCurrency: 'CRC',
        price: finalPrice,
        availability:
          (Number(product.available) || 0) > 0
            ? 'https://schema.org'
            : 'https://schema.org',
        itemCondition: 'https://schema.org',
        seller: {
          '@type': 'Organization',
          name: product.sellerName || 'Plaquitas CR',
        },
      },
      ...(product.totalReviews > 0 && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.totalRatings,
          reviewCount: product.totalReviews,
        },
      }),
    };

    return (
      <>
        {/* Datos estructurados para Google Rich Results */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Preload explícito en el HTML inicial */}
        {firstImage && (
          <link
            rel="preload"
            href={firstImage}
            as="image"
            fetchPriority="high"
          />
        )}

        <ProductShopDetailsView id={code} product={product} />
      </>
    );
  }

  notFound();
}
