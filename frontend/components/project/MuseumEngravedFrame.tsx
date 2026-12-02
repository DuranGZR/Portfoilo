import type { ReactNode } from 'react';

interface MuseumEngravedFrameProps {
  children: ReactNode;
  /** Framing scale: compact molding for gallery coverflow vs full molding for detail dossier. */
  variant?: 'gallery' | 'dossier';
  /** Emphasizes shadow/rim separation on the active centerpiece card. */
  active?: boolean;
  className?: string;
}

const CORNER_CLASSES = [
  'museum-corner museum-corner--tl',
  'museum-corner museum-corner--tr',
  'museum-corner museum-corner--bl',
  'museum-corner museum-corner--br',
] as const;

/**
 * Flush neoclassical hardwood gallery frame with lengthwise wood-grain rails,
 * 45° mitered corners, and a dark recessed rabbet hugging the artwork.
 */
export default function MuseumEngravedFrame({
  children,
  variant = 'gallery',
  active = true,
  className = '',
}: MuseumEngravedFrameProps) {
  const variantClass =
    variant === 'dossier'
      ? 'museum-engraved-frame--dossier'
      : 'museum-engraved-frame--gallery';
  const stateClass = active ? 'museum-engraved-frame--active' : '';

  return (
    <div
      className={`museum-engraved-frame ${variantClass} ${stateClass} ${className}`.trim()}
    >
      {/* Directional sculpted molding rails */}
      <span aria-hidden="true" className="museum-rail museum-rail--top" />
      <span aria-hidden="true" className="museum-rail museum-rail--bottom" />
      <span aria-hidden="true" className="museum-rail museum-rail--left" />
      <span aria-hidden="true" className="museum-rail museum-rail--right" />

      {/* Subtle 45° mitered corner seams without white hairline glare */}
      {CORNER_CLASSES.map((cornerClass) => (
        <svg
          key={cornerClass}
          viewBox="0 0 22 22"
          aria-hidden="true"
          className={cornerClass}
        >
          <line
            x1="0"
            y1="0"
            x2="22"
            y2="22"
            stroke="rgba(0, 0, 0, 0.48)"
            strokeWidth="1.2"
          />
        </svg>
      ))}

      {/* Dark recessed inner rabbet hugging the artwork window */}
      <div className="museum-engraved-fillet">{children}</div>
    </div>
  );
}
