import { useState } from 'react';

interface Option {
  value: string;
  label: string;
}

interface SelectGroupTwoProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: Option[];
  placeholder?: string;
}

export function SelectGroupTwo({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select options',
}: SelectGroupTwoProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (optValue: string) => {
    if (value.includes(optValue)) {
      onChange(value.filter((v) => v !== optValue));
    } else {
      onChange([...value, optValue]);
    }
  };

  return (
    <div>
      <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">
        {label}
      </label>
      <div className="relative z-20 bg-transparent dark:bg-form-input">
        <div
          className="relative flex items-center rounded border border-stroke py-3 px-5 outline-none transition cursor-pointer dark:border-form-strokedark dark:bg-form-input"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="flex flex-auto flex-wrap gap-3">
            {value.length > 0 ? (
              value.map((v) => {
                const opt = options.find((o) => o.value === v);
                return (
                  <span
                    key={v}
                    className="flex items-center gap-1.5 rounded bg-jotofa-navy/10 px-2 py-1 text-xs text-jotofa-navy dark:bg-jotofa-navy/30 dark:text-jotofa-gold"
                  >
                    {opt?.label || v}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOption(v);
                      }}
                      className="hover:text-danger cursor-pointer"
                    >
                      &times;
                    </button>
                  </span>
                );
              })
            ) : (
              <span className="text-body dark:text-bodydark">
                {placeholder}
              </span>
            )}
          </div>
          <svg
            className={`fill-current ${isOpen ? 'rotate-180' : ''}`}
            width="24"
            height="24"
            viewBox="0 0 24 24"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M6.293 8.293a1 1 0 011.414 0L12 12.586l4.293-4.293a1 1 0 111.414 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 010-1.414z"
            />
          </svg>
        </div>
        {isOpen && (
          <div className="absolute top-full left-0 z-40 mt-2 w-full rounded border border-stroke bg-white py-3 shadow-default dark:border-strokedark dark:bg-boxdark">
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => toggleOption(opt.value)}
                className={`flex items-center gap-2.5 px-5 py-2 cursor-pointer hover:bg-whiten dark:hover:bg-meta-4 ${
                  value.includes(opt.value) ? 'bg-whiten dark:bg-meta-4' : ''
                }`}
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    value.includes(opt.value)
                      ? 'border-jotofa-navy bg-jotofa-navy'
                      : 'border-stroke'
                  }`}
                >
                  {value.includes(opt.value) && (
                    <svg
                      className="fill-white"
                      width="10"
                      height="10"
                      viewBox="0 0 10 10"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M9.707 1.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-2-2a1 1 0 111.414-1.414L3.5 6.086l5.293-5.293a1 1 0 011.414 0z"
                      />
                    </svg>
                  )}
                </div>
                <span className="text-sm text-black dark:text-white">
                  {opt.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
