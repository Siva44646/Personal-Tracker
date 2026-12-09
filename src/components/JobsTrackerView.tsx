import {
  Briefcase,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import type { JobApplication, JobStatus } from '../types/tracker';
import { formatShortDate } from '../utils/date';
import { Card, StatCard } from './ui/Cards';

const JOB_STATUSES: JobStatus[] = [
  'Interested',
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
];

const STATUS_BADGE: Record<JobStatus, string> = {
  Interested: 'bg-white/[0.08] text-zinc-200 border border-white/[0.12]',
  Applied: 'bg-white text-black font-semibold',
  Assessment: 'bg-white/[0.14] text-white border border-white/25',
  Interview: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
  Selected: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  Rejected: 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
};

export const JobsTrackerView: React.FC = () => {
  const {
    state,
    todayStr,
    addJobApplication,
    updateJobApplication,
    deleteJobApplication,
  } = useTracker();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    company: '',
    role: '',
    jobLink: '',
    packageStipend: '',
    applicationDate: todayStr,
    status: 'Applied' as JobStatus,
    followUpDate: '',
    notes: '',
  });

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | JobStatus>('All');

  const totalApps = state.jobApplications.length;
  const interviewsCount = state.jobApplications.filter(
    (j) => j.status === 'Interview'
  ).length;
  const selectionsCount = state.jobApplications.filter(
    (j) => j.status === 'Selected'
  ).length;
  const pendingCount = state.jobApplications.filter(
    (j) =>
      j.status === 'Interested' ||
      j.status === 'Applied' ||
      j.status === 'Assessment'
  ).length;

  const resetForm = () => {
    setForm({
      company: '',
      role: '',
      jobLink: '',
      packageStipend: '',
      applicationDate: todayStr,
      status: 'Applied',
      followUpDate: '',
      notes: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return;
    if (editingId) {
      updateJobApplication(editingId, {
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
      });
    } else {
      addJobApplication({
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
      });
    }
    resetForm();
  };

  const startEdit = (job: JobApplication) => {
    setForm({
      company: job.company,
      role: job.role,
      jobLink: job.jobLink,
      packageStipend: job.packageStipend,
      applicationDate: job.applicationDate,
      status: job.status,
      followUpDate: job.followUpDate,
      notes: job.notes,
    });
    setEditingId(job.id);
    setShowForm(true);
  };

  const filtered = state.jobApplications.filter((j) => {
    const matchesSearch =
      !search.trim() ||
      j.company.toLowerCase().includes(search.trim().toLowerCase()) ||
      j.role.toLowerCase().includes(search.trim().toLowerCase());
    const matchesStatus = filterStatus === 'All' || j.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Job &amp; Internship Applications
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track your pipeline from interested roles to interviews and offers
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
          className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer self-start"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Close Form' : 'Add Application'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          staggerClass="luxury-stagger-1"
          label="Total Applications"
          value={totalApps}
          icon={<Briefcase className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-2"
          label="Pending Pipeline"
          value={pendingCount}
          subtext="Interested, Applied, Assessment"
          icon={<Clock className="w-5 h-5" />}
        />
        <StatCard
          staggerClass="luxury-stagger-3"
          label="Interviews"
          value={interviewsCount}
          icon={<Users className="w-5 h-5" />}
          accentClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
        />
        <StatCard
          staggerClass="luxury-stagger-4"
          label="Selections"
          value={selectionsCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
      </div>

      {showForm && (
        <Card className="p-5 border-white/25 luxury-enter">
          <h2 className="text-base font-semibold text-white mb-4">
            {editingId ? 'Edit Application' : 'New Job / Internship Application'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Company Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Razorpay / Zoho"
                value={form.company}
                onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Role
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Java Backend Developer Intern"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Package / Stipend
              </label>
              <input
                type="text"
                placeholder="e.g., 6 LPA / 25k per month"
                value={form.packageStipend}
                onChange={(e) =>
                  setForm((f) => ({ ...f, packageStipend: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Job Link
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={form.jobLink}
                onChange={(e) => setForm((f) => ({ ...f, jobLink: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Application Date
              </label>
              <input
                type="date"
                required
                value={form.applicationDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, applicationDate: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as JobStatus }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              >
                {JOB_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Follow-Up Date
              </label>
              <input
                type="date"
                value={form.followUpDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, followUpDate: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm font-mono-num"
              />
            </div>

            <div className="sm:col-span-12">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Notes (referral contact, assessment feedback, interview prep)
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>

            <div className="sm:col-span-12 flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-2 rounded-xl border border-white/[0.12] text-zinc-300 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="luxury-btn-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {editingId ? 'Update Application' : 'Save Application'}
              </button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search company or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as 'All' | JobStatus)
            }
            className="px-3 py-1.5 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
          >
            <option value="All">All Statuses</option>
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-400">
            {state.jobApplications.length === 0
              ? 'No job applications added yet. Click "Add Application" to start tracking your pipeline.'
              : 'No applications match your filter.'}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filtered.map((job) => (
              <div
                key={job.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-white">{job.company}</h3>
                    <span className="text-zinc-500">·</span>
                    <span className="text-sm text-zinc-300">{job.role}</span>
                    {job.jobLink && (
                      <a
                        href={job.jobLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-zinc-300 hover:text-white inline-flex items-center"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="font-mono-num">
                      Applied: {formatShortDate(job.applicationDate)}
                    </span>
                    {job.packageStipend && (
                      <span className="font-medium text-zinc-200">
                        {job.packageStipend}
                      </span>
                    )}
                    {job.followUpDate && (
                      <span className="font-mono-num text-amber-400">
                        Follow-up: {formatShortDate(job.followUpDate)}
                      </span>
                    )}
                  </div>

                  {job.notes && <p className="text-xs text-zinc-400">{job.notes}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={job.status}
                    onChange={(e) =>
                      updateJobApplication(job.id, {
                        status: e.target.value as JobStatus,
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${STATUS_BADGE[job.status]}`}
                  >
                    {JOB_STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-black text-white">
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => startEdit(job)}
                    aria-label="Edit application"
                    className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteJobApplication(job.id)}
                    aria-label="Delete application"
                    className="p-1.5 rounded-lg border border-white/[0.1] text-zinc-400 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
