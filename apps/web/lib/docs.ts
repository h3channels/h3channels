import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { serializeMDX } from './mdx';
import { MDXRemoteSerializeResult } from 'next-mdx-remote';

export interface DocMeta {
  title: string;
  description: string;
  lastUpdated?: string;
}

export interface DocPage {
  slug: string;
  meta: DocMeta;
  content: string;
  mdxSource?: MDXRemoteSerializeResult;
}

// In Next.js, process.cwd() is the project root (apps/web)
const docsDirectory = path.join(process.cwd(), 'content', 'docs');

export async function getDocBySlug(slug: string[]): Promise<DocPage | null> {
  try {
    const fullPath = path.join(docsDirectory, ...slug) + '.mdx';
    
    if (!fs.existsSync(fullPath)) {
      return null;
    }
    
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    const mdxSource = await serializeMDX(content);

    return {
      slug: slug.join('/'),
      meta: data as DocMeta,
      content,
      mdxSource,
    };
  } catch (error) {
    return null;
  }
}

export function getAllDocSlugs(): string[][] {
  function getFiles(dir: string, base: string[] = []): string[][] {
    const files = fs.readdirSync(dir);
    let slugs: string[][] = [];

    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        slugs = slugs.concat(getFiles(filePath, [...base, file]));
      } else if (file.endsWith('.mdx')) {
        const slug = [...base, file.replace(/\.mdx$/, '')];
        slugs.push(slug);
      }
    }

    return slugs;
  }

  try {
    if (!fs.existsSync(docsDirectory)) {
      return [];
    }
    return getFiles(docsDirectory);
  } catch (error) {
    return [];
  }
}
