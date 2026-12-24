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
          <h1 className="text-2xl font-bold tracking-tight text-white">
            English Communication Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Daily 30-minute fluency routine (10m listen · 10m speak · 10m record &amp; review) · {formatDisplayDate(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            aria-label="Previous day"
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl border border-white/[0.12] bg-[#0b0b0f] text-white text-sm font-mono-num"
            />
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            aria-label="Next day"
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-white cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {selectedDate !== todayStr && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="luxury-btn-white px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Today
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Selected Day Progress"
          value={`${dayPercent}%`}
          subtext={`${completedCount} / ${log.items.length} modules completed`}
          icon={<MessageSquare className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label="Practice Time"
          value={`${totalMinutes}m`}
          subtext={`Planned: ${plannedMinutes} min`}
          icon={<Clock className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="7-Day Consistency"
          value={`${weeklyConsistencyPct}%`}
          subtext={`${weeklyActiveDays} / 7 days practiced`}
          icon={<Check className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Daily Practice Checklist
            </h2>
            <span className="text-xs font-mono-num text-zinc-400">
              {completedCount}/{log.items.length} done
            </span>
          </div>

          <ProgressBar percent={dayPercent} colorClass="bg-white" />

          <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
            {log.items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 sm:px-4 flex items-center justify-between gap-3 hover:bg-white/[0.02]"
              >
                <button
                  type="button"
                  onClick={() => toggleEnglishItem(selectedDate, item.id)}
                  className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                >
                  <span
                    className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      item.completed
                        ? 'bg-white border-white text-black luxury-check-active'
                        : 'border-white/25 hover:border-white/60'
                    }`}
                  >
                    {item.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      item.completed ? 'line-through text-zinc-500' : 'text-white'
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
                    className="w-16 px-2 py-1 rounded-lg border border-white/[0.12] bg-black text-white text-xs font-mono-num text-right"
                  />
                  <span className="text-xs text-zinc-400">min</span>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Practice Notes (topics spoken, new words learned, podcasts/videos)
            </label>
            <textarea
              rows={3}
              placeholder="e.g., Shadowed 10 min technical interview answer; practiced 5 STAR stories; words: resilient, articulate, concise..."
              value={log.notes}
              onChange={(e) => updateEnglishNotes(selectedDate, e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-black text-white text-sm focus:outline-none focus:border-white/40"
            />
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <h2 className="text-base font-semibold text-white">Weekly Consistency</h2>
          <p className="text-xs text-zinc-400">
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
                    ? 'border-white/40 bg-white/[0.06]'
                    : 'border-white/[0.08] hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-zinc-200">
                    {formatWeekdayShort(pt.date)} · {formatShortDate(pt.date)}
                  </span>
                  <span className="font-mono-num text-zinc-400">
                    {pt.done}/{pt.total} ({pt.pct}%)
                  </span>
                </div>
                <ProgressBar
                  percent={pt.pct}
                  colorClass={pt.pct === 100 ? 'bg-emerald-400' : 'bg-white'}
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
