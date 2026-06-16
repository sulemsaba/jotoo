import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClickOutside } from '../ClickOutside';

const DropdownNotification = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      <li>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border-[0.5px] border-stroke bg-gray hover:text-primary dark:border-strokedark dark:bg-meta-4 dark:text-white cursor-pointer"
        >
          <svg
            className="fill-current"
            width="18"
            height="18"
            viewBox="0 0 18 18"
          >
            <path
              d="M16.1755 13.2187L14.4 11.4437V6.5437C14.4 3.9937 12.525 1.87495 10.05 1.4437V0.753052C10.05 0.331177 9.7125 -0.00634766 9.2625 -0.00634766C8.8125 -0.00634766 8.475 0.331177 8.475 0.753052V1.4437C5.9625 1.87495 4.125 3.9937 4.125 6.5437V11.4437L2.349 13.2187C2.1 13.4437 1.9875 13.7812 2.025 14.1187C2.0625 14.4562 2.25 14.7656 2.55 14.925C3.975 15.6375 6.7125 16.1625 9 16.1625C11.2875 16.1625 14.025 15.6375 15.45 14.925C15.75 14.7656 15.9375 14.4562 15.975 14.1187C16.0125 13.7812 15.9 13.4437 15.675 13.2187ZM9 14.625C6.76875 14.625 4.48125 14.2312 3.24375 13.6875L4.66875 12.2625C4.6875 12.2437 4.6875 12.225 4.6875 12.2062V6.5437C4.6875 4.2187 6.675 2.24995 9 2.24995C11.325 2.24995 13.3125 4.2187 13.3125 6.5437V12.2062C13.3125 12.225 13.3125 12.2437 13.3312 12.2625L14.7562 13.6875C13.5187 14.2312 11.2312 14.625 9 14.625Z"
              fill=""
            />
          </svg>
        </button>
      </li>
    </ClickOutside>
  );
};

export default DropdownNotification;
