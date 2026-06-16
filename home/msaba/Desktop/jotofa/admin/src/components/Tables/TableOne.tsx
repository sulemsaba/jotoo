hey // Reusable table component with template styling
import type { ReactNode } from 'react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => ReactNode);
  className?: string;
}

interface TableOneProps<T> {
  title?: string;
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  onRowClick?: (item: T) => void;
}

export function TableOne<T>({
  title,
  columns,
  data,
  isLoading,
  onRowClick,
}: TableOneProps<T>) {
  return (
    <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
      {title && (
        <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
          {title}
        </h4>
      )}

      <div className="flex flex-col">
        <div className="grid grid-cols-1 rounded-sm bg-gray-2 dark:bg-meta-4"
          style={{
            gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
          }}
        >
          {columns.map((col, i) => (
            <div key={i} className="p-2.5 xl:p-5">
              <h5 className="text-sm font-medium uppercase xsm:text-base">
                {col.header}
              </h5>
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="py-12 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-jotofa-navy border-t-transparent mx-auto"></div>
            <p className="mt-2 text-sm text-body dark:text-bodydark">Loading...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-body dark:text-bodydark">No data available</p>
          </div>
        ) : (
          data.map((item, rowIdx) => (
            <div
              key={rowIdx}
              className={`grid grid-cols-1 ${
                rowIdx === data.length - 1
                  ? ''
                  : 'border-b border-stroke dark:border-strokedark'
              } ${onRowClick ? 'cursor-pointer hover:bg-gray-2 dark:hover:bg-meta-4' : ''}`}
              style={{
                gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
              }}
              onClick={() => onRowClick?.(item)}
            >
              {columns.map((col, colIdx) => (
                <div key={colIdx} className={`flex items-center p-2.5 xl:p-5 ${col.className || ''}`}>
                  <p className="text-black dark:text-white">
                    {typeof col.accessor === 'function'
                      ? col.accessor(item)
                      : (item[col.accessor] as ReactNode)}
                  </p>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
