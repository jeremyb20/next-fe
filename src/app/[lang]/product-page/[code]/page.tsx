import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { endpoints } from '@/utils/axios';
import { IProductItem } from '@/types/product';
import { DOMAIN, HOST_API } from '@/config-global';
import { ProductShopDetailsView } from '@/sections/product/view';

// Tipos necesarios - ajustados según tu API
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
    const response = await fetch(
      `${HOST_API}${endpoints.petsmarket.getProductPublishedByCode}?code=${code}`,
      {
        next: { revalidate: 3600 },
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          message: 'Producto no encontrado',
        };
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching product data:', error);
    return {
      success: false,
      message: 'Error al conectar con el servidor',
    };
  }
}

export async function generateStaticParams() {
  try {
    const response = await fetch(
      `${HOST_API}${endpoints.petsmarket.listPublished}`,
      { next: { revalidate: 3600 }, headers: { 'Content-Type': 'application/json' } }
    );
    if (!response.ok) return [];
    const data = await response.json();
    const products: IProductItem[] = data?.payload ?? [];
    return products.map((p) => ({ code: p.code }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, code } = await params;
  const language = lang?.toLowerCase() === 'en' ? 'en' : 'es';

  const data = await getProductData(code);

  if (!data.success || !data.payload) {
    notFound();
  }

  const product = data.payload;
  const priceFormatted = `₡${product.price.toFixed(0)}`;
  const baseTitle =
    language === 'en'
      ? `${product.name} | Plaquitas CR`
      : `${product.name} | Plaquitas CR`;

  // ← Usar subDescription (texto plano) como fallback
  const description =
    product.subDescription ||
    product.description?.replace(/<[^>]*>/g, '').trim() ||
    `Compra ${product.name} por solo ${priceFormatted}.`;

  const canonicalUrl = `${DOMAIN}/${language}/product-page/${code}`;
  const imageUrl = product.coverUrl; // ya es absoluta (Cloudinary)

  return {
    title: baseTitle,
    description,
    metadataBase: new URL(DOMAIN),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: baseTitle,
      description,
      images: imageUrl
        ? [{ url: imageUrl, width: 1200, height: 630, alt: product.name }]
        : undefined, // ← si no hay imagen, no poner array vacío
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
      'og:price:amount': product.price.toFixed(2), // ← decimal, no entero
      'og:price:currency': 'CRC', // ← colones, no USD
      'product:availability': product.available > 0 ? 'InStock' : 'OutOfStock', // ← PascalCase
      'product:condition': 'new',
      'product:brand': 'Plaquitas CR',
    },
  };
}

export default async function ProductDetailsPage({ params }: Props) {
  const { code } = await params; // ← AWAIT aquí también
  const data = await getProductData(code);

  if (data.success && data.payload) {
    return <ProductShopDetailsView id={code} product={data.payload} />;
  }

  notFound();
}
