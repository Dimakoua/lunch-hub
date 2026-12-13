/**
 * JSON-LD Schema Markup Helpers
 */

export interface LocalBusinessSchema {
  '@context': string;
  '@type': string;
  name: string;
  description: string;
  url: string;
  logo?: string;
  sameAs?: string[];
  applicationCategory?: string;
  operatingSystem?: string;
  offers?: {
    '@type': string;
    price?: string;
    priceCurrency?: string;
    availability?: string;
  };
}

export interface ArticleSchema {
  '@context': string;
  '@type': string;
  headline: string;
  description: string;
  image?: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  author: {
    '@type': string;
    name: string;
  };
  publisher: {
    '@type': string;
    name: string;
    logo: {
      '@type': string;
      url: string;
    };
  };
  mainEntityOfPage: {
    '@type': string;
    '@id': string;
  };
}

export interface FAQSchema {
  '@context': string;
  '@type': string;
  mainEntity: Array<{
    '@type': string;
    name: string;
    acceptedAnswer: {
      '@type': string;
      text: string;
    };
  }>;
}

export function renderSchema(schema: object): string {
  return JSON.stringify(schema);
}

export function generateLocalBusinessSchema(baseUrl: string): LocalBusinessSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Lunch Hub',
    description:
      'Lunch Hub is a free restaurant discovery web app with a live map, random picker, spin wheel, and group polls for deciding where to eat lunch.',
    url: baseUrl,
    logo: `${baseUrl}/icon/android-icon-192x192.png`,
    sameAs: [baseUrl],
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CAD',
      availability: 'https://schema.org/InStock',
    },
  };
}

export function generateArticleSchema(
  title: string,
  description: string,
  url: string,
  datePublished: string,
  imageUrl: string,
  authorName: string
): ArticleSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    image: imageUrl,
    url,
    datePublished,
    dateModified: datePublished,
    author: {
      '@type': 'Organization',
      name: authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Lunch Hub',
      logo: {
        '@type': 'ImageObject',
        url: `${url.split('/').slice(0, 3).join('/')}/icon/android-icon-192x192.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

export interface BreadcrumbSchema {
  '@context': string;
  '@type': string;
  itemListElement: Array<{
    '@type': string;
    position: number;
    name: string;
    item?: string;
  }>;
}

export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>): FAQSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function generateBreadcrumbSchema(
  breadcrumbs: Array<{ name: string; url?: string }>
): BreadcrumbSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.url ? { item: crumb.url } : {}),
    })),
  };
}

export function generateRestaurantSchema(restaurant: {
  name: string;
  address?: string;
  cuisine?: string;
  lat: number;
  lon: number;
  rating?: number;
  reviewCount?: number;
  priceRange?: string;
  url?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: restaurant.name,
    ...(restaurant.cuisine ? { servesCuisine: restaurant.cuisine } : {}),
    ...(restaurant.priceRange ? { priceRange: restaurant.priceRange } : {}),
    ...(restaurant.url ? { url: restaurant.url } : {}),
    ...(restaurant.address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: restaurant.address,
          },
        }
      : {}),
    geo: {
      '@type': 'GeoCoordinates',
      latitude: restaurant.lat,
      longitude: restaurant.lon,
    },
    ...(restaurant.rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: restaurant.rating,
            reviewCount: restaurant.reviewCount ?? 1,
          },
        }
      : {}),
  };
}
