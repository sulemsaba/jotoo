import { useEffect, useRef } from 'react';
import flatpickr from 'flatpickr';

interface DatePickerOneProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
}

export function DatePickerOne({ label, value, onChange }: DatePickerOneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      const fp = flatpickr(inputRef.current, {
        onChange: (selectedDates) => {
          if (selectedDates[0]) {
            onChange(selectedDates[0].toISOString().split('T')[0]);
          }
        },
        dateFormat: 'Y-m-d',
      });
      return () => {
        fp.destroy();
      };
    }
  }, [onChange]);

  return (
    <div>
      <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          value={value}
          readOnly
          className="custom-input-date custom-input-date-1 w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-jotofa-navy active:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:focus:border-jotofa-navy"
          placeholder="YYYY-MM-DD"
        />
      </div>
    </div>
  );
}
