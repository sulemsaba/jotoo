interface SwitcherOneProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
}

export function SwitcherOne({ enabled, onChange, label }: SwitcherOneProps) {
  return (
    <div className="flex items-center gap-2">
      {label && (
        <span className="text-sm font-medium text-black dark:text-white">
          {label}
        </span>
      )}
      <label
        htmlFor="toggle1"
        className="flex cursor-pointer select-none items-center"
      >
        <div className="relative">
          <input
            type="checkbox"
            id="toggle1"
            className="sr-only"
            checked={enabled}
            onChange={() => onChange(!enabled)}
          />
          <div className="block h-8 w-14 rounded-full bg-stroke dark:bg-meta-4"></div>
          <div
            className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition ${
              enabled && '!right-1 !translate-x-full !bg-jotofa-navy dark:!bg-white'
            }`}
          ></div>
        </div>
      </label>
    </div>
  );
}
