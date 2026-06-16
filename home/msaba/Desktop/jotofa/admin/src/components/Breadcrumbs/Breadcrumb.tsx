import { Link, useLocation } from 'react-router-dom';

export function Breadcrumb() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const getPageTitle = (path: string): string => {
    const titles: Record<string, string> = {
      '': 'Dashboard',
      jobs: 'Jobs',
      subsidiaries: 'Subsidiaries',
      categories: 'Categories',
      applications: 'Applications',
      contacts: 'Contact Submissions',
      news: 'News & Blog',
    };
    return titles[path] || path.charAt(0).toUpperCase() + path.slice(1);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-title-md2 font-semibold text-black dark:text-white">
        {getPageTitle(pathnames[0] || '')}
      </h2>
      <nav>
        <ol className="flex items-center gap-2">
          <li>
            <Link className="font-medium text-body dark:text-bodydark" to="/">
              Dashboard
            </Link>
          </li>
          {pathnames.map((name, index) => {
            const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
            const isLast = index === pathnames.length - 1;
            return (
              <li key={name} className="flex items-center gap-2">
                <span className="text-body dark:text-bodydark">/</span>
                {isLast ? (
                  <span className="font-medium text-jotofa-navy dark:text-jotofa-gold">
                    {getPageTitle(name)}
                  </span>
                ) : (
                  <Link className="font-medium text-body dark:text-bodydark" to={routeTo}>
                    {getPageTitle(name)}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
