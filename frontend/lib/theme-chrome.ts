export type PortfolioTheme = 'light' | 'dark';

export const THEME_SURFACE_COLOR: Record<PortfolioTheme, string> = {
  light: '#CDCDCD',
  dark: '#0E0E0E',
};

/**
 * Synchronize root theme attributes, CSS color-scheme, canvas backgrounds, and
 * `<meta name="theme-color">` so mobile browsers (including iOS Safari) repaint
 * top and bottom browser chrome cleanly on initial mount and theme transitions.
 */
export function syncThemeChrome(
  theme: PortfolioTheme,
  options: { updateDataset?: boolean } = {},
): void {
  if (typeof document === 'undefined') return;

  const { updateDataset = true } = options;
  const color = THEME_SURFACE_COLOR[theme];
  const root = document.documentElement;

  if (updateDataset) {
    root.dataset.heroTheme = theme;
  }

  root.style.colorScheme = theme;
  root.style.backgroundColor = color;
  if (document.body) {
    document.body.style.backgroundColor = color;
  }

  const metas = Array.from(
    document.head.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
  );
  const nextMeta = document.createElement('meta');
  nextMeta.name = 'theme-color';
  nextMeta.content = color;

  if (metas.length > 0) {
    const [primary, ...duplicates] = metas;
    duplicates.forEach((node) => node.remove());
    if (primary.getAttribute('content') !== color) {
      // Replacing the element guarantees WebKit/Safari triggers chrome repaint.
      primary.replaceWith(nextMeta);
    }
  } else {
    document.head.appendChild(nextMeta);
  }
}
