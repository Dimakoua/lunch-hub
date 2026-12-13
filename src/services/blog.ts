import fm from 'front-matter';

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface BlogPostAttributes {
  title: string;
  date: string;
  description: string;
  cover_image?: string;
  image?: string;
  author?: string;
  tags?: string[];
  keywords?: string;
  faqs?: BlogFAQ[];
}

export interface BlogPost {
  slug: string;
  attributes: BlogPostAttributes;
  body: string;
}

export function parseBlogPost(slug: string, markdownContent: string): BlogPost {
  const { attributes, body } = fm<BlogPostAttributes>(markdownContent);
  const normalizedAttributes: BlogPostAttributes = {
    ...attributes,
    cover_image: attributes.cover_image || attributes.image,
    keywords: attributes.keywords || (Array.isArray(attributes.tags) ? attributes.tags.join(', ') : undefined),
  };
  return { slug, attributes: normalizedAttributes, body };
}

let cachedAllPostsPromise: Promise<BlogPost[]> | null = null;

export function loadAllBlogPosts(): Promise<BlogPost[]> {
  if (cachedAllPostsPromise) {
    return cachedAllPostsPromise;
  }
  cachedAllPostsPromise = (async () => {
    const files = import.meta.glob('/public/blog-posts/*.md', { query: '?raw', import: 'default' });
    const postPromises = Object.entries(files).map(async ([path, loader]) => {
      const slug = path.split('/').pop()?.replace('.md', '') || '';
      const content = await (loader as () => Promise<string>)();
      return parseBlogPost(slug, content);
    });
    const allPosts = await Promise.all(postPromises);
    allPosts.sort((a, b) => new Date(b.attributes.date).getTime() - new Date(a.attributes.date).getTime());
    return allPosts;
  })();
  return cachedAllPostsPromise;
}
