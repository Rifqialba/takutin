import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Takutin - Cerita Horror dari berbagai penulis',
    template: '%s | Takutin'
  },
  description: 'Platform berbagi cerita horror dengan nuansa minimalis ala Medium. Temukan kisah seram atau bagikan cerita horormu sendiri.',
  keywords: ['horror', 'cerita horror', 'blog horror', 'menulis horror', 'kisah seram'],
  authors: [{ name: 'Takutin Community' }],
  creator: 'Takutin',
  publisher: 'Takutin',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Takutin - Cerita Horror',
    description: 'Platform berbagi cerita horror dengan nuansa minimalis ala Medium',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Takutin',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Takutin - Cerita Horror',
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Takutin - Cerita Horror',
    description: 'Platform berbagi cerita horror dengan nuansa minimalis ala Medium',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};