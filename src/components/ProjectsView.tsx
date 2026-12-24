import {
  Check,
  ExternalLink,
  FolderGit2,
  Globe,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import { calculateProjectsSummary } from '../utils/trackerEngine';
import { Card, ProgressBar, StatCard } from './ui/Cards';

export const ProjectsView: React.FC = () => {
  const {
    state,
    toggleProjectTask,
    addProjectTask,
    deleteProjectTask,
    updateProject,
    addProject,
  } = useTracker();

  const [newTaskDrafts, setNewTaskDrafts] = useState<Record<string, string>>({});
  const [newTechDrafts, setNewTechDrafts] = useState<Record<string, string>>({});
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    phaseLabel: 'Custom Project',
    description: '',
    techStackText: 'Python, FastAPI',
  });

  const summary = calculateProjectsSummary(state.projects);

  const handleAddTask = (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    const title = newTaskDrafts[projectId]?.trim();
    if (!title) return;
    addProjectTask(projectId, title);
    setNewTaskDrafts((prev) => ({ ...prev, [projectId]: '' }));
  };

  const handleAddTech = (e: React.FormEvent, projectId: string, currentStack: string[]) => {
    e.preventDefault();
    const tag = newTechDrafts[projectId]?.trim();
    if (!tag) return;
    if (!currentStack.includes(tag)) {
      updateProject(projectId, { techStack: [...currentStack, tag] });
    }
    setNewTechDrafts((prev) => ({ ...prev, [projectId]: '' }));
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;
    addProject({
      title: newProject.title.trim(),
      phaseLabel: newProject.phaseLabel.trim() || 'Custom',
      description: newProject.description.trim(),
      techStack: newProject.techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: '',
      deployUrl: '',
      notes: '',
    });
    setNewProject({
      title: '',
      phaseLabel: 'Custom Project',
      description: '',
      techStackText: 'Python, FastAPI',
    });
    setShowAddProject(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Portfolio Projects Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track milestones, tech stack, GitHub repositories, and live deployments across all 5 AI projects
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddProject((v) => !v)}
          className="luxury-btn-white inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer self-start"
        >
          {showAddProject ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAddProject ? 'Close' : 'Add Project'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Projects"
          value={summary.totalProjects}
          subtext="Core AI developer portfolio"
          icon={<FolderGit2 className="w-5 h-5" />}
        />
        <StatCard
          label="Projects Completed"
          value={`${summary.completedProjects} / ${summary.totalProjects}`}
          subtext="100% milestones finished"
          icon={<Check className="w-5 h-5" />}
          accentClass="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        />
        <StatCard
          label="Overall Portfolio Progress"
          value={`${summary.overallProjectPercent}%`}
          subtext="Calculated from project milestones"
          icon={<Globe className="w-5 h-5" />}
        />
      </div>

      {showAddProject && (
        <Card className="p-5 border-white/25 luxury-enter">
          <h2 className="text-base font-semibold text-white mb-4">Add Custom Project</h2>
          <form onSubmit={handleCreateProject} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Project Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Voice RAG Interview Coach"
                value={newProject.title}
                onChange={(e) =>
                  setNewProject((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Phase Label
              </label>
              <input
                type="text"
                value={newProject.phaseLabel}
                onChange={(e) =>
                  setNewProject((p) => ({ ...p, phaseLabel: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Tech Stack (comma-separated)
              </label>
              <input
                type="text"
                value={newProject.techStackText}
                onChange={(e) =>
                  setNewProject((p) => ({ ...p, techStackText: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>
            <div className="sm:col-span-12">
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={newProject.description}
                onChange={(e) =>
                  setNewProject((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-sm"
              />
            </div>
            <div className="sm:col-span-12 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddProject(false)}
                className="px-3.5 py-2 rounded-xl border border-white/[0.12] text-zinc-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="luxury-btn-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Create Project
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Project Cards */}
      <div className="space-y-5">
        {state.projects.map((project) => {
          const totalTasks = project.tasks.length;
          const completedTasks = project.tasks.filter((t) => t.completed).length;
          const percent =
            totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          return (
            <Card key={project.id} className="p-5 sm:p-6 space-y-5">
              {/* Top Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-black">
                      {project.phaseLabel}
                    </span>
                    <span className="text-xs font-mono-num text-zinc-400">
                      {completedTasks}/{totalTasks} milestones
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white">{project.title}</h2>
                  <textarea
                    rows={2}
                    value={project.description}
                    onChange={(e) =>
                      updateProject(project.id, { description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-white/[0.08] bg-white/[0.02] text-xs text-zinc-300 focus:outline-none focus:border-white/30"
                  />
                </div>

                <div className="md:w-48 shrink-0 text-left md:text-right">
                  <span className="text-2xl font-bold font-mono-num text-white">
                    {percent}%
                  </span>
                  <div className="mt-2">
                    <ProgressBar
                      percent={percent}
                      colorClass={percent === 100 ? 'bg-emerald-400' : 'bg-white'}
                      heightClass="h-2"
                    />
                  </div>
                </div>
              </div>

              {/* Safety Rules if present (AI Job Application Assistant) */}
              {project.safetyRules && project.safetyRules.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Mandatory Safety &amp; Honesty Guardrails</span>
                  </div>
                  <ul className="space-y-1 text-xs text-zinc-300">
                    {project.safetyRules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-amber-300 shrink-0" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tech Stack Tags */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  Technology Stack
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-zinc-200"
                    >
                      <span>{tech}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateProject(project.id, {
                            techStack: project.techStack.filter((t) => t !== tech),
                          })
                        }
                        aria-label={`Remove ${tech}`}
                        className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <form
                    onSubmit={(e) => handleAddTech(e, project.id, project.techStack)}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      type="text"
                      placeholder="+ Tech"
                      value={newTechDrafts[project.id] ?? ''}
                      onChange={(e) =>
                        setNewTechDrafts((prev) => ({
                          ...prev,
                          [project.id]: e.target.value,
                        }))
                      }
                      className="w-24 px-2.5 py-1 rounded-lg border border-white/[0.1] bg-black text-xs text-white"
                    />
                  </form>
                </div>
              </div>

              {/* Repo & Deploy Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    GitHub Repository URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="https://github.com/username/repo"
                      value={project.githubUrl}
                      onChange={(e) =>
                        updateProject(project.id, { githubUrl: e.target.value })
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
                    />
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open GitHub repository"
                        className="p-2 rounded-xl border border-white/[0.14] text-zinc-200 hover:text-white hover:bg-white/[0.08]"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                    Live Deployment URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="https://your-project.vercel.app"
                      value={project.deployUrl}
                      onChange={(e) =>
                        updateProject(project.id, { deployUrl: e.target.value })
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
                    />
                    {project.deployUrl && (
                      <a
                        href={project.deployUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open live deployment"
                        className="p-2 rounded-xl border border-white/[0.14] text-zinc-200 hover:text-white hover:bg-white/[0.08]"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Tasks & Milestones */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  Tasks &amp; Milestones
                </p>
                <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
                  {project.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.02]"
                    >
                      <button
                        type="button"
                        onClick={() => toggleProjectTask(project.id, task.id)}
                        className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                      >
                        <span
                          className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                            task.completed
                              ? 'bg-white border-white text-black luxury-check-active'
                              : 'border-white/25'
                          }`}
                        >
                          {task.completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <span
                          className={`text-xs sm:text-sm ${
                            task.completed ? 'line-through text-zinc-500' : 'text-zinc-100'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProjectTask(project.id, task.id)}
                        aria-label="Delete milestone"
                        className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => handleAddTask(e, project.id)}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    placeholder="Add a milestone or task..."
                    value={newTaskDrafts[project.id] ?? ''}
                    onChange={(e) =>
                      setNewTaskDrafts((prev) => ({
                        ...prev,
                        [project.id]: e.target.value,
                      }))
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white hover:text-black text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Add Task
                  </button>
                </form>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Project Notes &amp; Architecture Decisions
                </label>
                <textarea
                  rows={2}
                  placeholder="Key design tradeoffs, bugs solved, or interview talking points..."
                  value={project.notes}
                  onChange={(e) =>
                    updateProject(project.id, { notes: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-white/[0.12] bg-black text-white text-xs"
                />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
