import { useColorMode } from '../../hooks/useColorMode';

const DarkModeSwitcher = () => {
  const [colorMode, setColorMode] = useColorMode();

  return (
    <li>
      <label
        className="relative m-0 block h-7.5 w-14 rounded-full"
        aria-label="Toggle dark mode"
      >
        <input
          type="checkbox"
          onChange={() => {
            setColorMode(colorMode === 'light' ? 'dark' : 'light');
          }}
          checked={colorMode === 'dark'}
          className="absolute top-0 z-50 m-0 h-full w-full cursor-pointer opacity-0"
        />
        <span
          className={`block h-full rounded-full bg-stroke dark:bg-meta-4 ${
            colorMode === 'dark' ? '!bg-jotofa-navy' : ''
          }`}
        >
          <span
            className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition-all duration-300 ${
              colorMode === 'dark' ? 'translate-x-full bg-white' : ''
            }`}
          >
            {colorMode === 'dark' ? (
              <svg
                className="fill-jotofa-navy"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  d="M7.99992 3.24646C7.26658 3.24646 6.56658 3.3798 5.93325 3.61313C6.29992 3.7798 6.59992 4.04646 6.79992 4.41313C7.29992 5.31313 6.99992 6.44646 6.09992 6.94646C5.19992 7.44646 4.06658 7.14646 3.56658 6.24646C3.33325 5.84646 3.23325 5.3798 3.26658 4.91313C1.79992 5.9798 0.866585 7.74646 0.866585 9.74646C0.866585 13.0798 3.53325 15.7465 6.86658 15.7465C9.99992 15.7465 12.5333 13.3798 12.7999 10.3131C12.5333 10.4131 12.2666 10.4465 11.9999 10.4465C10.1333 10.4465 8.59992 8.91313 8.59992 7.04646C8.59992 5.61313 9.53325 4.3798 10.7999 3.84646C9.93325 3.44646 8.99992 3.24646 7.99992 3.24646Z"
                  fill=""
                />
              </svg>
            ) : (
              <svg
                className="fill-jotofa-navy"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path
                  d="M7.99992 13.7535C8.53325 13.7535 9.06659 13.6869 9.59992 13.5535C9.59992 13.5535 9.59992 13.5535 9.59992 13.5202C8.73325 13.2869 7.99992 12.7869 7.59992 12.0869C7.09992 11.1869 7.39992 10.0535 8.29992 9.55354C9.19992 9.05354 10.3333 9.35354 10.8333 10.2535C11.0666 10.6535 11.1666 11.1202 11.1333 11.5869C12.5999 10.5202 13.5333 8.75354 13.5333 6.75354C13.5333 3.42021 10.8666 0.75354 7.53325 0.75354C4.19992 0.75354 1.53325 3.42021 1.53325 6.75354C1.53325 10.0869 4.19992 12.7535 7.53325 12.7535H7.99992Z"
                  fill=""
                />
              </svg>
            )}
          </span>
        </span>
      </label>
    </li>
  );
};

export default DarkModeSwitcher;
