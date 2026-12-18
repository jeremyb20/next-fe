// app/sitemap.ts
import { MetadataRoute } from 'next';

import { endpoints } from '@/utils/axios';
import { IProductItem } from '@/types/product';
import { DOMAIN, HOST_API } from '@/config-global';

const baseUrl = (DOMAIN || 'https://plaquitascr.com').replace(/\/$/, '');

async function fetchAllProducts(): Promise<IProductItem[]> {
  try {
    const response = await fetch(
      `${HOST_API}${endpoints.petsmarket.listPublished}`,
      {
        next: { revalidate: 600 },
        headers: { 'Content-Type': 'application/json' },
      }
    );
    if (!response.ok) return [];
    const data = await response.json();
    return data?.payload ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const languages = ['es', 'en'];

  const staticRoutes = [
    { path: '', priority: 1.0, changefreq: 'daily' as const },
    { path: 'about-us', priority: 0.8, changefreq: 'weekly' as const },
    { path: 'contact-us', priority: 0.8, changefreq: 'weekly' as const },
    { path: 'faqs', priority: 0.7, changefreq: 'weekly' as const },
    {
      path: 'terms-and-conditions',
      priority: 0.7,
      changefreq: 'weekly' as const,
    },
    {
      path: 'privacy-policy',
      priority: 0.7,
      changefreq: 'weekly' as const,
    },
    {
      path: 'product-page',
      priority: 0.7,
      changefreq: 'weekly' as const,
    },
    { path: 'personalizar', priority: 0.7, changefreq: 'monthly' as const },
  ];

  const urls: MetadataRoute.Sitemap = [];

  for (const lang of languages) {
    for (const route of staticRoutes) {
      const urlPath = route.path ? `/${lang}/${route.path}` : `/${lang}`;
      urls.push({
        url: `${baseUrl}${urlPath}`,
        lastModified: new Date(),
        changeFrequency: route.changefreq,
        priority: route.priority,
      });
    }
  }

  const products = await fetchAllProducts();
  for (const p of products) {
    if (!p.code) continue;

    const galleryUrls = Array.isArray(p.images)
      ? p.images.map((img) => img.imageURL).filter(Boolean)
      : [];

    const uniqueImages = Array.from(
      new Set(
        [p.coverUrl, ...galleryUrls].filter(
          (url): url is string =>
            typeof url === 'string' && url.startsWith('http')
        )
      )
    );

    for (const lang of languages) {
      urls.push({
        url: `${baseUrl}/${lang}/product-page/${p.code}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
        ...(uniqueImages.length > 0 && { images: uniqueImages }),
      });
    }
  }

  return urls;
}
