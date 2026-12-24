import type { NavTab } from '../types/tracker';

export type ChecklistSection = 'learning' | 'schedule' | 'review';

export interface AppRouteState {
  tab: NavTab;
  date: string;
  section: ChecklistSection;
}

export interface HistoryRouteState {
  asc90Nav: true;
  tab: NavTab;
  date: string;
  section: ChecklistSection;
}

const VALID_TABS = new Set<NavTab>([
  'dashboard',
  'checklist',
  'calendar',
  'projects',
  'learning',
  'dsa',
  'english',
  'fitness',
  'jobs',
  'reports',
  'settings',
]);

const VALID_SECTIONS = new Set<ChecklistSection>(['learning', 'schedule', 'review']);

export function isValidNavTab(value: unknown): value is NavTab {
  return typeof value === 'string' && VALID_TABS.has(value as NavTab);
}

export function isValidChecklistSection(value: unknown): value is ChecklistSection {
  return typeof value === 'string' && VALID_SECTIONS.has(value as ChecklistSection);
}

export function isValidDateStr(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isHistoryRouteState(value: unknown): value is HistoryRouteState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<HistoryRouteState>;
  return candidate.asc90Nav === true && isValidNavTab(candidate.tab);
}

export function createHistoryRouteState(route: AppRouteState): HistoryRouteState {
  return {
    asc90Nav: true,
    tab: route.tab,
    date: route.date,
    section: route.section,
  };
}

export function isSameRoute(a: AppRouteState, b: AppRouteState): boolean {
  if (a.tab !== b.tab) return false;
  if (a.tab === 'checklist') {
    return a.date === b.date && a.section === b.section;
  }
  return true;
}

export function parseRouteFromSearchAndState(
  search: string,
  historyState: unknown,
  fallbackDate: string
): AppRouteState {
  if (isHistoryRouteState(historyState)) {
    return {
      tab: historyState.tab,
      date: isValidDateStr(historyState.date) ? historyState.date : fallbackDate,
      section: isValidChecklistSection(historyState.section)
        ? historyState.section
        : 'learning',
    };
  }

  const params = new URLSearchParams(search);
  const tabParam = params.get('tab');
  const dateParam = params.get('date');
  const sectionParam = params.get('section');

  return {
    tab: isValidNavTab(tabParam) ? tabParam : 'dashboard',
    date: isValidDateStr(dateParam) ? dateParam : fallbackDate,
    section: isValidChecklistSection(sectionParam) ? sectionParam : 'learning',
  };
}

export function buildRouteUrl(
  route: AppRouteState,
  currentHref: string,
  todayStr: string
): string {
  const url = new URL(currentHref);

  if (route.tab === 'dashboard') {
    url.searchParams.delete('tab');
    url.searchParams.delete('date');
    url.searchParams.delete('section');
  } else {
    url.searchParams.set('tab', route.tab);
    if (route.tab === 'checklist') {
      if (route.date && route.date !== todayStr) {
        url.searchParams.set('date', route.date);
      } else {
        url.searchParams.delete('date');
      }
      if (route.section !== 'learning') {
        url.searchParams.set('section', route.section);
      } else {
        url.searchParams.delete('section');
      }
    } else {
      url.searchParams.delete('date');
      url.searchParams.delete('section');
    }
  }

  return `${url.pathname}${url.search}${url.hash}`;
}
