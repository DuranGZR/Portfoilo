import type { ReactNode } from 'react';

interface SectionIndexProps {
  /** Two-digit section plate number, e.g. "01" through "06". */
  index: string;
  /** Localized section badge label. */
  label: string;
  /** Header alignment variant. */
  align?: 'left' | 'center';
  /** Optional inline metadata/status indicator rendered after the guide rule. */
  status?: ReactNode;
}

/**
 * Architectural plate header rendered at the top of each portfolio section.
 */
export function SectionIndex({
  index,
  label,
  align = 'left',
  status,
}: SectionIndexProps) {
  if (align === 'center') {
    return (
      <div className="flex items-center justify-center gap-2 mb-2 sm:mb-2.5">
        <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#CDCDCD]/80 portfolio-light:text-ink tabular-nums select-none">
          §{index}
        </span>
        <span
          aria-hidden="true"
          className="font-mono text-[11px] text-[#636363]/65 portfolio-light:text-ink-muted select-none"
        >
          /
        </span>
        <span className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#636363] portfolio-light:text-ink-accent">
          {label}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center flex-wrap gap-2 mb-2 sm:mb-3">
      <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#CDCDCD]/80 portfolio-light:text-ink tabular-nums select-none shrink-0">
        §{index}
      </span>
      <span
        aria-hidden="true"
        className="font-mono text-[11px] text-[#636363]/65 portfolio-light:text-ink-muted select-none shrink-0"
      >
        /
      </span>
      <span className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#636363] portfolio-light:text-ink-accent shrink-0">
        {label}
      </span>
      {status && (
        <>
          <span
            aria-hidden="true"
            className="font-mono text-[11px] text-[#636363]/55 portfolio-light:text-ink-muted select-none"
          >
            ·
          </span>
          <div className="flex items-center gap-1.5">{status}</div>
        </>
      )}
    </div>
  );
}
