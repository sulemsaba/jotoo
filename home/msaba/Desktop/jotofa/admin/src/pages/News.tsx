import { useState } from 'react';
import toast from 'react-hot-toast';

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image_url?: string;
  published: boolean;
  created_at: string;
}

const mockNews: NewsItem[] = [];

export function News() {
  const [news] = useState<NewsItem[]>(mockNews);
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 rounded bg-jotofa-navy px-4 py-2 text-sm font-medium text-white hover:bg-opacity-90 cursor-pointer">
          <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16"><path d="M15 7H9V1c0-.6-.4-1-1-1S7 .4 7 1v6H1c-.6 0-1 .4-1 1s.4 1 1 1h6v6c0 .6.4 1 1 1s1-.4 1-1V9h6c.6 0 1-.4 1-1s-.4-1-1-1z"/></svg>
          New Article
        </button>
      </div>

      <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5">
        <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
          News & Blog ({news.length})
        </h4>
        <div className="flex flex-col">
          <div className="grid grid-cols-5 rounded-sm bg-gray-2 dark:bg-meta-4">
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Title</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Slug</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Published</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Date</h5></div>
            <div className="p-2.5 xl:p-5"><h5 className="text-sm font-medium uppercase">Actions</h5></div>
          </div>
          <div className="py-10 text-center text-body dark:text-bodydark text-sm">
            No articles yet. This feature needs a news/blog API endpoint.
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowForm(false)}>
          <div className="w-full max-w-2xl rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-stroke px-6 py-4 dark:border-strokedark flex items-center justify-between">
              <h3 className="text-xl font-semibold text-black dark:text-white">New Article</h3>
              <button onClick={() => setShowForm(false)} className="text-body hover:text-black dark:text-bodydark cursor-pointer text-2xl">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-body dark:text-bodydark">
                News & Blog CRUD functionality is ready for backend integration. 
                Create a `/admin/news` endpoint with fields: title, slug, excerpt, content, image_url, published, created_at.
              </p>
            </div>
            <div className="flex justify-end gap-3 border-t border-stroke px-6 py-4 dark:border-strokedark">
              <button onClick={() => setShowForm(false)} className="rounded border border-stroke px-5 py-2 text-sm font-medium text-black hover:bg-gray-2 dark:border-strokedark dark:text-white dark:hover:bg-meta-4 cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
