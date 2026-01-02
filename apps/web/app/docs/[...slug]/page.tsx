import { notFound } from 'next/navigation';
import { getDocBySlug, getAllDocSlugs } from '@/lib/docs';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { DocsSidebar } from '@/components/DocsSidebar';
import { DocsTOC } from '@/components/DocsTOC';
import { MDXContent } from '@/components/MDXContent';
import { SyntaxHighlight } from '@/components/SyntaxHighlight';

// Disable static generation for now due to client component issues with MDXRemote
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const slugs = getAllDocSlugs();
    const params = slugs.map((slug) => ({ slug }));
    return params;
  } catch (error) {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string[] } }) {
  try {
    const doc = await getDocBySlug(params.slug);
    if (!doc) return {};
    return {
      title: `${doc.meta.title} - H3Channels Docs`,
      description: doc.meta.description,
    };
  } catch (error) {
    return {};
  }
}

export default async function DocPage({ params }: { params: { slug: string[] } }) {
  try {
    const doc = await getDocBySlug(params.slug);

    if (!doc) {
      notFound();
    }

    if (!doc.mdxSource) {
      notFound();
    }

    // Extract headings for TOC from the content
    const tocItems: { id: string; title: string; level: number }[] = [];
    const headingRegex = /^###?\s+(.+)$/gm;
    let match;
    while ((match = headingRegex.exec(doc.content)) !== null) {
      const title = match[1];
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const level = match[0].startsWith('###') ? 3 : 2;
      tocItems.push({ id, title, level });
    }

    return (
      <>
        <SyntaxHighlight />
        <Header />
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
            <DocsSidebar />

            <main className="min-w-0 flex-1 py-4 sm:py-8">
              <div className="mx-auto max-w-3xl">
                {/* Breadcrumbs */}
                <nav className="mb-4 text-sm text-muted">
                  <a href="/docs/introduction" className="hover:text-brand">
                    Docs
                  </a>
                  <span className="mx-2">/</span>
                  <span className="text-fg">{doc.meta.title}</span>
                </nav>

                {/* Content */}
                <article className="max-w-none">
                  <MDXContent source={doc.mdxSource} />
                </article>

                {/* Prev/Next Navigation */}
                <div className="mt-12 flex items-center justify-between border-t border-border pt-8">
                  <div>
                    <a href="#" className="text-sm font-medium text-brand hover:underline">
                      ← Previous
                    </a>
                  </div>
                  <div>
                    <a href="#" className="text-sm font-medium text-brand hover:underline">
                      Next →
                    </a>
                  </div>
                </div>

              </div>
            </main>

            <DocsTOC items={tocItems} />
          </div>
        </div>
        <Footer />
      </>
    );
  } catch (error) {
    notFound();
  }
}
