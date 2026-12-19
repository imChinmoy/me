export type SiteTheme = 'light' | 'dark' | 'blue';

export const THEME_COLOR: Record<SiteTheme, string> = {
  light: '#f4efe2',
  dark: '#0e1116',
  blue: '#061428',
};

const FAVICON_PATH: Record<SiteTheme, string> = {
  light: '/favicon-light.svg',
  dark: '/favicon-dark.svg',
  blue: '/favicon-blue.svg',
};

/**
 * Updates `<link rel="icon">` (with cache-busting query string so browsers immediately
 * swap the tab icon) and `<meta name="theme-color">` to match the active theme.
 */
export function applyThemeMetaAndFavicon(theme: SiteTheme): void {
  if (typeof document === 'undefined') return;

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = THEME_COLOR[theme];
  } else {
    const el = document.createElement('meta');
    el.name = 'theme-color';
    el.content = THEME_COLOR[theme];
    document.head.appendChild(el);
  }

  const nextHref = `${FAVICON_PATH[theme]}?v=${theme}-${Math.floor(Date.now() / 1000)}`;
  let iconLink = document.querySelector<HTMLLinkElement>('link[data-dynamic-favicon]');
  if (!iconLink) {
    iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  }

  if (iconLink) {
    // Replace node in head to force Safari/Chrome/Firefox to repaint the favicon reliably
    const fresh = document.createElement('link');
    fresh.rel = 'icon';
    fresh.type = 'image/svg+xml';
    fresh.setAttribute('data-dynamic-favicon', 'true');
    fresh.href = nextHref;
    iconLink.replaceWith(fresh);
  } else {
    const fresh = document.createElement('link');
    fresh.rel = 'icon';
    fresh.type = 'image/svg+xml';
    fresh.setAttribute('data-dynamic-favicon', 'true');
    fresh.href = nextHref;
    document.head.appendChild(fresh);
  }
}

/**
 * Runs a circular reveal theme transition using the View Transitions API where supported.
 * Falls back cleanly to an immediate theme update when unsupported or reduced-motion is on.
 */
export function transitionThemeWithCircle(
  originEl: HTMLElement | null,
  applyTheme: () => void
): void {
  if (typeof document === 'undefined') {
    applyTheme();
    return;
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => {
      ready: Promise<void>;
    };
  };

  if (reduced || !docWithVT.startViewTransition) {
    // Subtle CSS fallback fade
    document.documentElement.classList.add('theme-transitioning');
    applyTheme();
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 260);
    return;
  }

  const rect = originEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
  const y = rect ? rect.top + rect.height / 2 : 32;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const vt = docWithVT.startViewTransition(() => {
    applyTheme();
  });

  vt.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
        },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {
      // Theme already applied if view transition was aborted
    });
}
