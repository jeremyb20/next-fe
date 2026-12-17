// app/robots.ts
import { MetadataRoute } from 'next';

import { DOMAIN } from '@/config-global';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (DOMAIN || 'https://plaquitascr.com').replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/reset-password',
          '/verify-email',
          '/dashboard',
          '/profile',
          '/settings',
          '/es/sign-in',
          '/es/sign-up',
          '/en/sign-in',
          '/en/sign-up',
        ],
      },
      {
        userAgent: ['GPTBot', 'CCBot', 'ImagesiftBot'],
        disallow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
