import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import fm from 'front-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const baseUrl = (process.env.SITE_URL || 'https://thelunchub.com').replace(/\/$/, '');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function markdownToBasicHtml(md = '') {
  const lines = md.split('\n');
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line === '---' || line === '***') continue;
    if (line.startsWith('|')) continue; // skip markdown tables in basic fallback
    if (line.startsWith('#### ')) {
      out.push(`<h4>${escapeHtml(line.slice(5).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</h4>`);
    } else if (line.startsWith('### ')) {
      out.push(`<h3>${escapeHtml(line.slice(4).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</h3>`);
    } else if (line.startsWith('## ')) {
      out.push(`<h2>${escapeHtml(line.slice(3).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</h2>`);
    } else if (line.startsWith('# ')) {
      out.push(`<h1>${escapeHtml(line.slice(2).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))}</h1>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      const text = line.slice(2).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      out.push(`<p>• ${text}</p>`);
    } else {
      const text = line.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      out.push(`<p>${text}</p>`);
    }
  }
  return out.join('\n');
}

function buildPageHtml(template, { route, title, description, ogType = 'website', image, keywords, schemas = [], bodyHtml = '' }) {
  const canonicalUrl = `${baseUrl}${route === '/' ? '/' : route}`;
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : `${baseUrl}${image}`
    : `${baseUrl}/images/lunchhub-og-image.png`;

  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeHtml(description)}" data-rh="true" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[^>]*>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" data-rh="true" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" data-rh="true" />`
  );

  const extraHead = [];
  if (keywords) {
    extraHead.push(`<meta name="keywords" content="${escapeHtml(keywords)}" data-rh="true" />`);
  }
  for (const schema of schemas) {
    extraHead.push(`<script type="application/ld+json" data-rh="true">${JSON.stringify(schema)}</script>`);
  }
  if (extraHead.length > 0) {
    html = html.replace('</head>', `  ${extraHead.join('\n  ')}\n</head>`);
  }

  if (bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  }

  return html;
}

function writeRouteHtml(route, html) {
  if (route === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf-8');
    return;
  }
  const cleanRoute = route.replace(/^\//, '');
  const targetDir = path.join(distDir, cleanRoute);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
}

function run() {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    console.error('dist/index.html not found. Run vite build first.');
    process.exit(1);
  }
  const template = fs.readFileSync(templatePath, 'utf-8');

  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Lunch Hub',
    description:
      'Lunch Hub is a free restaurant discovery web app with a live map, random picker, spin wheel, and group polls for deciding where to eat lunch.',
    url: baseUrl,
    logo: `${baseUrl}/icon/android-icon-192x192.png`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD', availability: 'https://schema.org/InStock' },
  };

  // 1. Home / Map route (/)
  const homeFaqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does Lunch Hub help me decide where to eat lunch?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Enter any address or use your current location to see nearby restaurants on a live map, filter by cuisine or walking distance, spin the lunch wheel, or create a shareable group poll.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is Lunch Hub free and does it require an account?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Lunch Hub is 100% free with no sign-up required for searching, spinning the wheel, or voting in group lunch polls.',
        },
      },
    ],
  };

  writeRouteHtml(
    '/',
    buildPageHtml(template, {
      route: '/',
      title: 'Where to Eat Lunch Near You? Live Map & Picker | Lunch Hub',
      description:
        'Not sure where to go for lunch? See nearby restaurants on a live map, filter by cuisine & Open Now, or spin the wheel to decide in 10 seconds. Free, no sign-up.',
      keywords: 'where to eat lunch, where to go for lunch, restaurants near me, lunch map, lunch hub',
      schemas: [softwareSchema, homeFaqSchema],
      bodyHtml: `<main><h1>Where to Eat Lunch Near You?</h1><p>Stop debating where to go for lunch. Lunch Hub lets you explore nearby restaurants on a live interactive map, filter by cuisine, walking distance, or price, spin the random lunch wheel, or start a group lunch poll with coworkers in seconds.</p><section><h2>How Lunch Hub Works</h2><ul><li><strong>Live Restaurant Map:</strong> Search any address or use GPS to see nearby lunch spots immediately.</li><li><strong>Spin the Lunch Wheel:</strong> Can't decide? Let the random restaurant wheel pick a spot from your filtered list.</li><li><strong>Group Lunch Polls &amp; Swipe Match:</strong> Share a link with your team to vote in 1 click—no login required.</li></ul></section><nav><a href="/restaurants">Lunch Picker</a> | <a href="/guide">City Dining Guides</a> | <a href="/guide/toronto">Toronto Dining Guide</a> | <a href="/blog">Food Guides &amp; Blog</a> | <a href="/blog/how-to-decide-where-to-eat-lunch">How to Decide Where to Eat</a></nav></main>`,
    })
  );

  // 2. /restaurants landing page
  writeRouteHtml(
    '/restaurants',
    buildPageHtml(template, {
      route: '/restaurants',
      title: 'Where to Go for Lunch? Pick a Spot in Seconds | Lunch Hub',
      description:
        'Stop debating where to eat lunch. Enter any address to explore nearby restaurants, filter by Open Now or price, vote in group polls, or spin the lunch wheel.',
      keywords: 'where to go for lunch, where to eat lunch, lunch picker, random restaurant generator, lunch hub',
      schemas: [softwareSchema, homeFaqSchema],
      bodyHtml: `<main><h1>Decide Lunch Faster with Lunch Hub</h1><p>Enter your address or use your current location to discover top-rated restaurants near you. Filter by cuisine, walking radius, or deals, spin the random restaurant picker wheel, or launch a group lunch poll with no sign-up required.</p><section><h2>Popular Toronto &amp; City Lunch Guides</h2><ul><li><a href="/blog/best-lunch-toronto">Best Lunch in Toronto: Neighbourhood Guide</a></li><li><a href="/blog/cheap-lunches-financial-district-toronto">Best Quick Lunches in the Financial District Under $15</a></li><li><a href="/blog/toronto-midtown-dining">Best Restaurants &amp; Lunch Spots in Midtown Toronto</a></li><li><a href="/guide/toronto">Toronto City Dining Guide</a></li></ul></section><nav><a href="/">Live Map</a> | <a href="/guide">All City Guides</a> | <a href="/blog">Lunch Hub Blog</a></nav></main>`,
    })
  );

  // 3. Blog posts
  const blogDir = path.join(rootDir, 'public/blog-posts');
  const blogFiles = fs.readdirSync(blogDir).filter((f) => f.endsWith('.md'));
  const blogPosts = [];

  for (const file of blogFiles) {
    const slug = file.replace(/\.md$/, '');
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf-8');
    const { attributes, body } = fm(raw);
    const coverImage = attributes.cover_image || attributes.image || '/images/lunchhub-og-image.png';
    const fullImage = coverImage.startsWith('http') ? coverImage : `${baseUrl}${coverImage}`;
    const postUrl = `${baseUrl}/blog/${slug}`;
    const authorName = attributes.author || 'Lunch Hub Team';
    const publishedIso = attributes.date ? new Date(attributes.date).toISOString() : new Date().toISOString();

    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: attributes.title,
        description: attributes.description,
        image: fullImage,
        url: postUrl,
        datePublished: publishedIso,
        dateModified: publishedIso,
        author: { '@type': 'Organization', name: authorName },
        publisher: {
          '@type': 'Organization',
          name: 'Lunch Hub',
          logo: { '@type': 'ImageObject', url: `${baseUrl}/icon/android-icon-192x192.png` },
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
      },
    ];

    if (Array.isArray(attributes.faqs) && attributes.faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: attributes.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }

    const keywords = attributes.keywords || (Array.isArray(attributes.tags) ? attributes.tags.join(', ') : '');
    const bodyHtml = `<main><article><h1>${escapeHtml(attributes.title)}</h1><p>${escapeHtml(attributes.description)}</p>${markdownToBasicHtml(body)}</article></main>`;

    writeRouteHtml(
      `/blog/${slug}`,
      buildPageHtml(template, {
        route: `/blog/${slug}`,
        title: `${attributes.title} | Lunch Hub`,
        description: attributes.description,
        ogType: 'article',
        image: coverImage,
        keywords,
        schemas,
        bodyHtml,
      })
    );

    blogPosts.push({ slug, title: attributes.title, description: attributes.description });
  }

  // 4. /blog index
  const blogLinksHtml = blogPosts
    .map((p) => `<li><a href="/blog/${p.slug}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.description)}</li>`)
    .join('');
  writeRouteHtml(
    '/blog',
    buildPageHtml(template, {
      route: '/blog',
      title: 'Lunch Hub Blog — Toronto Food Guides, Tips & Reviews',
      description: 'Explore curated Toronto lunch guides, neighbourhood dining picks, and budget-friendly restaurant recommendations from the Lunch Hub team.',
      bodyHtml: `<main><h1>Lunch Hub Blog</h1><ul>${blogLinksHtml}</ul></main>`,
    })
  );

  // 5. /guide, /guide/:city, /guide/:city/:cuisine
  const cityCuisinesPath = path.join(rootDir, 'public/data/city-cuisines.json');
  const cityCuisinesData = JSON.parse(fs.readFileSync(cityCuisinesPath, 'utf-8'));
  const cities = cityCuisinesData.cities || [];
  const cuisines = cityCuisinesData.cuisines || [];

  const cityLinksHtml = cities.map((c) => `<li><a href="/guide/${c.slug}">${escapeHtml(c.name)}</a></li>`).join('');
  writeRouteHtml(
    '/guide',
    buildPageHtml(template, {
      route: '/guide',
      title: 'City & Cuisine Dining Guides | Lunch Hub',
      description: 'Browse curated city and cuisine dining guides across Toronto, New York, Chicago, Vancouver, London, Tokyo, Paris, Mexico City, and more.',
      bodyHtml: `<main><h1>City Dining Guides</h1><ul>${cityLinksHtml}</ul></main>`,
    })
  );

  let routeCount = 4 + blogPosts.length;
  for (const city of cities) {
    const recsHtml = (city.recommendations || [])
      .map((r) => `<li><strong>${escapeHtml(r.name)}</strong> (${escapeHtml(r.cuisine)} — ${escapeHtml(r.area)}): ${escapeHtml(r.whyGo)}</li>`)
      .join('');
    const cityCuisines = (city.cuisines || [])
      .map((cuisineName) => cuisines.find((c) => c.name === cuisineName))
      .filter(Boolean);
    const cuisineLinksHtml = cityCuisines
      .map((c) => `<li><a href="/guide/${city.slug}/${c.id}">${escapeHtml(c.name)} in ${escapeHtml(city.name)}</a></li>`)
      .join('');
    const bestAreasHtml = (city.bestAreas || []).map((a) => escapeHtml(a)).join(', ');

    writeRouteHtml(
      `/guide/${city.slug}`,
      buildPageHtml(template, {
        route: `/guide/${city.slug}`,
        title: `Best Lunch Spots & Restaurants in ${city.name} | Lunch Hub`,
        description: city.description,
        bodyHtml: `<main><h1>Best Restaurants &amp; Lunch Spots in ${escapeHtml(city.name)}</h1><p>${escapeHtml(city.longDescription || city.description)}</p>${city.lunchCulture ? `<section><h2>Lunch Culture in ${escapeHtml(city.name)}</h2><p>${escapeHtml(city.lunchCulture)}</p></section>` : ''}${bestAreasHtml ? `<p><strong>Top Neighborhoods:</strong> ${bestAreasHtml}</p>` : ''}${recsHtml ? `<section><h2>Top Picks</h2><ul>${recsHtml}</ul></section>` : ''}${cuisineLinksHtml ? `<section><h2>Browse by Cuisine</h2><ul>${cuisineLinksHtml}</ul></section>` : ''}<nav><a href="/guide">All City Guides</a> | <a href="/restaurants">Find Nearby Restaurants</a></nav></main>`,
      })
    );
    routeCount++;

    for (const cuisine of cityCuisines) {
      const matchingRecsList = (city.recommendations || [])
        .filter((r) => (r.cuisine || '').toLowerCase() === cuisine.name.toLowerCase());
      if (matchingRecsList.length === 0) continue;

      const matchingRecs = matchingRecsList
        .map((r) => `<li><strong>${escapeHtml(r.name)}</strong> (${escapeHtml(r.area)}): ${escapeHtml(r.whyGo)}${r.mustTry ? ` — Must try: ${escapeHtml(r.mustTry)}` : ''}</li>`)
        .join('');

      writeRouteHtml(
        `/guide/${city.slug}/${cuisine.id}`,
        buildPageHtml(template, {
          route: `/guide/${city.slug}/${cuisine.id}`,
          title: `Best ${cuisine.name} Restaurants in ${city.name} | Lunch Hub`,
          description: `Discover the best ${cuisine.name} restaurants and lunch spots in ${city.name}. Filter by Open Now, walking distance, and top picks on Lunch Hub.`,
          bodyHtml: `<main><h1>Best ${escapeHtml(cuisine.name)} Restaurants in ${escapeHtml(city.name)}</h1><p>${escapeHtml(cuisine.description || `Explore top-rated ${cuisine.name} lunch and dinner spots in ${city.name} on Lunch Hub.`)}</p>${cuisine.typicalDishes ? `<p><strong>Popular Dishes:</strong> ${escapeHtml(cuisine.typicalDishes)}</p>` : ''}${cuisine.tips ? `<p><strong>Ordering Tips:</strong> ${escapeHtml(cuisine.tips)}</p>` : ''}${cuisine.priceRange ? `<p><strong>Typical Price:</strong> ${escapeHtml(cuisine.priceRange)} — ${escapeHtml(cuisine.bestFor || '')}</p>` : ''}${matchingRecs ? `<section><h2>Recommended ${escapeHtml(cuisine.name)} Spots in ${escapeHtml(city.name)}</h2><ul>${matchingRecs}</ul></section>` : ''}${bestAreasHtml ? `<p><strong>Popular Neighborhoods in ${escapeHtml(city.name)}:</strong> ${bestAreasHtml}</p>` : ''}<nav><a href="/guide/${city.slug}">${escapeHtml(city.name)} Dining Guide</a> | <a href="/guide">All Cities</a> | <a href="/restaurants">Open Live Map</a></nav></main>`,
        })
      );
      routeCount++;
    }
  }

  console.log(`✓ Prerendered SEO HTML for ${routeCount} routes in dist/`);
}

run();
