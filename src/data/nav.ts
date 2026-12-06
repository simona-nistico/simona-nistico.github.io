export type NavItem = {
  id: string;
  label: string;
  short: string;
  href: string;
  icon: string;
  bottom: boolean;
};

export const nav: NavItem[] = [
  { id: 'home', label: 'Home', short: 'Home', href: '/', icon: 'home', bottom: true },
  { id: 'research', label: 'Research', short: 'Research', href: '/research/', icon: 'lightbulb', bottom: true },
  { id: 'publications', label: 'Publications', short: 'Papers', href: '/publications/', icon: 'menu_book', bottom: true },
  { id: 'teaching', label: 'Teaching', short: 'Teaching', href: '/teaching/', icon: 'co_present', bottom: true },
  { id: 'service', label: 'Service', short: 'Service', href: '/service/', icon: 'handshake', bottom: false },
  { id: 'group', label: 'Group & theses', short: 'Group', href: '/group/', icon: 'diversity_3', bottom: false },
  { id: 'projects', label: 'Projects', short: 'Projects', href: '/projects/', icon: 'rocket_launch', bottom: false },
  { id: 'talks', label: 'Talks', short: 'Talks', href: '/talks/', icon: 'mic', bottom: false },
  { id: 'news', label: 'News', short: 'News', href: '/news/', icon: 'newspaper', bottom: true },
];

/** The nav id whose href is the longest prefix of the path ('/' only matches exactly). */
export function currentNavId(pathname: string): string | undefined {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (path === '/') return 'home';
  return nav.find((item) => item.href !== '/' && path.startsWith(item.href))?.id;
}
