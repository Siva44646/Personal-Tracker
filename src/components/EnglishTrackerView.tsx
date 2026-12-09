import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageSquare,
} from 'lucide-react';
import React from 'react';
import { useTracker } from '../context/TrackerContext';
import {
  addDays,
  formatDisplayDate,
  formatShortDate,
  formatWeekdayShort,
} from '../utils/date';
import { getOrCreateEnglishLog } from '../utils/trackerEngine';
import { Card, ProgressBar, StatCard } from './ui/Cards';

export const EnglishTrackerView: React.FC = () => {
  const {
    state,
    todayStr,
    selectedDate,
    setSelectedDate,
    toggleEnglishItem,
    updateEnglishNotes,
    updateEnglishItemDuration,
  } = useTracker();

  const log = getOrCreateEnglishLog(state, selectedDate);
  const completedCount = log.items.filter((i) => i.completed).length;
  const totalMinutes = log.items
    .filter((i) => i.completed)
    .reduce((sum, i) => sum + i.durationMinutes, 0);
  const plannedMinutes = log.items.reduce((sum, i) => sum + i.durationMinutes, 0);
  const dayPercent =
    log.items.length > 0 ? Math.round((completedCount / log.items.length) * 100) : 0;

  // Weekly consistency (last 7 days ending on selectedDate)
  const weekDates: string[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    weekDates.push(addDays(selectedDate, -i));
  }

  let weeklyDoneItems = 0;
  let weeklyTotalItems = 0;
  let weeklyActiveDays = 0;

  const weekPoints = weekDates.map((d) => {
    const entry = getOrCreateEnglishLog(state, d);
    const done = entry.items.filter((x) => x.completed).length;
    weeklyDoneItems += done;
    weeklyTotalItems += entry.items.length;
    if (done > 0) weeklyActiveDays += 1;
    return {
      date: d,
      done,
      total: entry.items.length,
      pct: entry.items.length > 0 ? Math.round((done / entry.items.length) * 100) : 0,
      notes: entry.notes,
    };
  });

  const weeklyConsistencyPct =
    weeklyTotalItems > 0 ? Math.round((weeklyDoneItems / weeklyTotalItems) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            English Communication Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Daily 45-minute fluency routine · {formatDisplayDate(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-mono-num"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Selected Day Progress"
          value={`${dayPercent}%`}
          subtext={`${completedCount} / ${log.items.length} modules completed`}
          icon={<MessageSquare className="w-5 h-5" />}
          accentClass="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
        />
        <StatCard
          label="Practice Time"
          value={`${totalMinutes}m`}
          subtext={`Planned: ${plannedMinutes} min`}
          icon={<Clock className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="7-Day Consistency"
          value={`${weeklyConsistencyPct}%`}
          subtext={`${weeklyActiveDays} / 7 days practiced`}
          icon={<Check className="w-5 h-5" />}
          accentClass="bg-sky-500/10 text-sky-600 dark:text-sky-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Checklist */}
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Daily Practice Checklist
            </h2>
            <span className="text-xs font-mono-num text-slate-500">
              {completedCount}/{log.items.length} done
            </span>
          </div>

          <ProgressBar percent={dayPercent} colorClass="bg-emerald-500" />

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200/70 dark:border-slate-800/70 rounded-xl overflow-hidden">
            {log.items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:px-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => toggleEnglishItem(selectedDate, item.id)}
                  className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                >
                  <span
                    className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      item.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {item.completed && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      item.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.title}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={item.durationMinutes}
                    onChange={(e) =>
                      updateEnglishItemDuration(
                        selectedDate,
                        item.id,
                        Number(e.target.value)
                      )
                    }
                    aria-label={`${item.title} minutes`}
                    className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono-num text-right"
                  />
                  <span className="text-xs text-slate-500">min</span>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Practice Notes (topics spoken, new words learned, podcasts/videos)
            </label>
            <textarea
              rows={3}
              placeholder="e.g., Shadowed 10 min technical interview answer; practiced 5 STAR stories; words: resilient, articulate, concise..."
              value={log.notes}
              onChange={(e) => updateEnglishNotes(selectedDate, e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </Card>

        {/* Weekly Consistency */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Weekly Consistency
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            7-day window ending {formatShortDate(selectedDate)}
          </p>

          <div className="space-y-2.5">
            {weekPoints.map((pt) => (
              <button
                key={pt.date}
                type="button"
                onClick={() => setSelectedDate(pt.date)}
                className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  pt.date === selectedDate
                    ? 'border-indigo-500/60 bg-indigo-500/5'
                    : 'border-slate-200/70 dark:border-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {formatWeekdayShort(pt.date)} · {formatShortDate(pt.date)}
                  </span>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {pt.done}/{pt.total} ({pt.pct}%)
                  </span>
                </div>
                <ProgressBar
                  percent={pt.pct}
                  colorClass={pt.pct === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}
                  heightClass="h-1.5"
                />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
