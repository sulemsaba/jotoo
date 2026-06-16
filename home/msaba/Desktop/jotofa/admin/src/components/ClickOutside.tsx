import { useRef, useEffect, type ReactNode } from 'react';

interface ClickOutsideProps {
  children: ReactNode;
  exceptionRef?: React.RefObject<HTMLElement>;
  onClick: () => void;
  className?: string;
}

export function ClickOutside({
  children,
  exceptionRef,
  onClick,
  className,
}: ClickOutsideProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickListener = (event: MouseEvent) => {
      let clickedInside: boolean | null = false;

      if (exceptionRef) {
        clickedInside =
          (wrapperRef.current && wrapperRef.current.contains(event.target as Node)) ||
          (exceptionRef.current && exceptionRef.current === event.target) ||
          (exceptionRef.current && exceptionRef.current.contains(event.target as Node));
      } else {
        clickedInside =
          wrapperRef.current && wrapperRef.current.contains(event.target as Node);
      }

      if (!clickedInside) {
        onClick();
      }
    };

    document.addEventListener('click', handleClickListener);
    return () => document.removeEventListener('click', handleClickListener);
  }, [onClick, exceptionRef]);

  return (
    <div ref={wrapperRef} className={className}>
      {children}
    </div>
  );
}
