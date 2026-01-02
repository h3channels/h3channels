import { serialize } from 'next-mdx-remote/serialize';
import { MDXRemoteSerializeResult } from 'next-mdx-remote';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';

// Temporarily removed remark-gfm due to "inTable" compatibility issues
// Can be re-added later if needed for GFM features like tables
// import remarkGfm from 'remark-gfm';

export async function serializeMDX(content: string): Promise<MDXRemoteSerializeResult> {
  try {
    return await serialize(content, {
      mdxOptions: {
        remarkPlugins: [
          // remark-gfm removed temporarily due to compatibility issues
        ],
        rehypePlugins: [
          rehypeSlug,
          [
            rehypeHighlight as any,
            {
              detect: true,
              ignoreMissing: true,
            },
          ],
        ] as any,
      },
    });
  } catch (error) {
    throw error;
  }
}
