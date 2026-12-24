import { describe, expect, it } from 'vitest';
import {
  buildRouteUrl,
  createHistoryRouteState,
  isSameRoute,
  parseRouteFromSearchAndState,
} from './navigation';

describe('navigation history helpers', () => {
  it('defaults to dashboard and today when URL and state are empty', () => {
    const parsed = parseRouteFromSearchAndState('', null, '2026-12-24');
    expect(parsed).toEqual({
      tab: 'dashboard',
      date: '2026-12-24',
      section: 'learning',
    });
  });

  it('prefers valid history state over query params on popstate', () => {
    const state = createHistoryRouteState({
      tab: 'calendar',
      date: '2026-12-28',
      section: 'schedule',
    });
    const parsed = parseRouteFromSearchAndState(
      '?tab=projects',
      state,
      '2026-12-24'
    );
    expect(parsed.tab).toBe('calendar');
    expect(parsed.date).toBe('2026-12-28');
    expect(parsed.section).toBe('schedule');
  });

  it('parses URL search params and falls back safely on invalid values', () => {
    const parsed = parseRouteFromSearchAndState(
      '?tab=checklist&date=2026-12-27&section=review',
      null,
      '2026-12-24'
    );
    expect(parsed).toEqual({
      tab: 'checklist',
      date: '2026-12-27',
      section: 'review',
    });

    const invalid = parseRouteFromSearchAndState(
      '?tab=nonexistent&date=bad-date&section=bad',
      null,
      '2026-12-24'
    );
    expect(invalid).toEqual({
      tab: 'dashboard',
      date: '2026-12-24',
      section: 'learning',
    });
  });

  it('builds clean URLs while preserving Supabase auth fragments and unrelated params', () => {
    const rootUrl = buildRouteUrl(
      { tab: 'dashboard', date: '2026-12-24', section: 'learning' },
      'https://ascend-90-tracker.vercel.app/?tab=projects#access_token=abc',
      '2026-12-24'
    );
    expect(rootUrl).toBe('/#access_token=abc');

    const checklistUrl = buildRouteUrl(
      { tab: 'checklist', date: '2026-12-26', section: 'schedule' },
      'https://ascend-90-tracker.vercel.app/',
      '2026-12-24'
    );
    expect(checklistUrl).toBe('/?tab=checklist&date=2026-12-26&section=schedule');
  });

  it('detects duplicate route transitions accurately', () => {
    expect(
      isSameRoute(
        { tab: 'projects', date: '2026-12-24', section: 'learning' },
        { tab: 'projects', date: '2026-12-25', section: 'schedule' }
      )
    ).toBe(true);

    expect(
      isSameRoute(
        { tab: 'checklist', date: '2026-12-24', section: 'learning' },
        { tab: 'checklist', date: '2026-12-24', section: 'review' }
      )
    ).toBe(false);
  });
});
