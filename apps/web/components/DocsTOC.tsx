'use client';

export interface TOCItem {
  id: string;
  title: string;
  level: number;
}

export function DocsTOC({ items }: { items: TOCItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="hidden xl:block w-64 flex-shrink-0">
      <div className="sticky top-20 max-h-[calc(100vh-5rem)] overflow-y-auto py-8 pl-8">
        <h4 className="mb-3 text-sm font-semibold text-fg">On this page</h4>
        <ul className="space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.id} className={item.level === 3 ? 'pl-4' : ''}>
              <a
                href={`#${item.id}`}
                className="text-muted hover:text-brand"
              >
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

