
/**
 * Central route registry for Ellaria.
 * Existing routes are preserved. Planned routes are marked separately.
 */

export const ROUTES = {
  home: '/',
  search: '/search',
  discover: '/discover',
  create: '/create',
  chat: '/chat',
  legacyChat: '/community/chat',
  profile: '/profile',
  notifications: '/notifications',
  community: '/community',
  shop: '/shop',
  coins: '/coins',
  coinTransactions: '/coins/transactions',
  inventory: '/inventory',
  settings: '/settings',
  notificationSettings: '/settings/notifications',
  profileSettings: '/settings/profile',
  storyArchive: '/settings/story-archive',
  bookmark: '/bookmark',
  history: '/history',
  dailyReward: '/daily-reward',
  leaderboard: '/leaderboard',
  trending: '/trending',
  newSeries: '/new-series',
  newUpdate: '/new-update',
  vip: '/vip',
  admin: '/admin',
  founder: '/founder',
  readerMaintenance: '/maintenance/reading',
} as const;

export const ROUTE_STATUS = {
  home: 'existing',
  search: 'existing',
  discover: 'existing',
  create: 'existing',
  chat: 'planned',
  legacyChat: 'existing',
  profile: 'existing',
  notifications: 'existing',
  community: 'existing',
  shop: 'existing',
  coins: 'existing',
  coinTransactions: 'existing',
  inventory: 'planned',
  settings: 'existing',
  notificationSettings: 'existing',
  profileSettings: 'existing',
  storyArchive: 'existing',
  bookmark: 'existing',
  history: 'existing',
  dailyReward: 'existing',
  leaderboard: 'existing',
  trending: 'existing',
  newSeries: 'existing',
  newUpdate: 'existing',
  vip: 'existing',
  admin: 'existing',
  founder: 'planned',
  readerMaintenance: 'planned',
} as const;

export const ROUTE_HELPERS = {
  publicProfile: (username: string) =>
    `/profile/${encodeURIComponent(username)}`,

  series: (slug: string) =>
    `/series/${encodeURIComponent(slug)}`,

  reader: (slug: string, chapterId: string) =>
    `/reader/${encodeURIComponent(slug)}/${encodeURIComponent(chapterId)}`,

  post: (id: string) =>
    `/discover/posts/${encodeURIComponent(id)}`,

  sharing: (id: string) =>
    `/discover/sharing/${encodeURIComponent(id)}`,

  creatorEditor: (seriesId: string) =>
    `/create/${encodeURIComponent(seriesId)}`,
} as const;

export type EllariaRoute = keyof typeof ROUTES;
export type RouteStatus = 'existing' | 'planned';

export function getRouteStatus(route: EllariaRoute): RouteStatus {
  return ROUTE_STATUS[route];
}
      
