// app/sitemap.ts
import { MetadataRoute } from 'next';

import { endpoints } from '@/utils/axios';
import { IProductItem } from '@/types/product';
import { DOMAIN, HOST_API } from '@/config-global';

const baseUrl = DOMAIN;

async function fetchAllProducts(): Promise<IProductItem[]> {
  try {
    const response = await fetch(
      `${HOST_API}${endpoints.petsmarket.listPublished}`,
      {
        next: { revalidate: 3600 },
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
    { path: 'sign-in', priority: 0.6, changefreq: 'monthly' as const },
    { path: 'sign-up', priority: 0.6, changefreq: 'monthly' as const },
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
    urls.push({
      url: `${baseUrl}/es/product-page/${p.code}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  }

  if (process.env.NODE_ENV === 'development') {
    console.log(`Sitemap generado: ${urls.length} URLs`);
  }

  return urls;
}
