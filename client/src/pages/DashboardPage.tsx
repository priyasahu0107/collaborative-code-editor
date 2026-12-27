import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import {
  Plus,
  FolderOpen,
  FileCode2,
  Code2,
  Clock,
  Search,
  Trash2,
  Pencil,
  ArrowRight,
  Lock,
  Globe,
  Mail,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useProjectStore } from '../stores/projectStore';
import { useAuthStore } from '../stores/authStore';
import { listPendingInvitations, type PendingInvitation } from '../services/invitation.service';
import { Button } from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import LoadingState from '../components/common/LoadingState';
import ProjectFormModal from '../components/projects/ProjectFormModal';
import type { Project } from '../types';

const LANGUAGE_BADGE_COLORS: Record<string, string> = {
  javascript: 'bg-amber-50 text-amber-700 border-amber-200',
  typescript: 'bg-blue-50 text-blue-700 border-blue-200',
  python: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  java: 'bg-orange-50 text-orange-700 border-orange-200',
  cpp: 'bg-purple-50 text-purple-700 border-purple-200',
  go: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  rust: 'bg-rose-50 text-rose-700 border-rose-200',
  html: 'bg-pink-50 text-pink-700 border-pink-200',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    projects,
    pagination,
    isLoading,
    error,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    clearError,
  } = useProjectStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updatedAt' | 'createdAt' | 'name'>('updatedAt');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects({
        limit: 12,
        search: searchQuery.trim() || undefined,
        sortBy,
        sortOrder: sortBy === 'name' ? 'asc' : 'desc',
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchProjects, searchQuery, sortBy]);

  useEffect(() => {
    listPendingInvitations()
      .then((data) => setPendingInvitations(Array.isArray(data) ? data : []))
      .catch(() => {
        // Non-blocking: ignore if invitations endpoint fails
      });
  }, []);

  const stats = useMemo(() => {
    const totalFiles = projects.reduce((sum, p) => sum + (p.fileCount || 0), 0);
    const langCounts = projects.reduce<Record<string, number>>((acc, p) => {
      const lang = p.defaultLanguage || 'javascript';
      acc[lang] = (acc[lang] || 0) + 1;
      return acc;
    }, {});
    const topLanguage =
      Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

    return {
      totalProjects: pagination?.total ?? projects.length,
      totalFiles,
      topLanguage,
      pendingInvites: pendingInvitations.length,
    };
  }, [projects, pagination, pendingInvitations]);

  const handleCreateProject = async (data: {
    name: string;
    description?: string;
    defaultLanguage: string;
  }) => {
    setIsSubmitting(true);
    try {
      const project = await createProject(data);
      navigate(`/workspace/${project.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProject = async (data: {
    name: string;
    description?: string;
    defaultLanguage: string;
    visibility?: 'private' | 'public';
  }) => {
    if (!editingProject) return;
    setIsSubmitting(true);
    try {
      await updateProject(editingProject.id, data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setIsSubmitting(true);
    try {
      await deleteProject(deletingProject.id);
      setDeletingProject(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && projects.length === 0 && !searchQuery) {
    return <LoadingState />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6 lg:p-8">
      {/* Header / Hero */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Developer Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'Developer'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your collaborative workspaces, files, and team invitations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            All Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Button onClick={() => setIsCreateModalOpen(true)} size="sm" className="px-4 py-2">
            <Plus className="mr-1.5 h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Projects</span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <FolderOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{stats.totalProjects}</p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Files</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <FileCode2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{stats.totalFiles}</p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Top Language</span>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Code2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold capitalize text-slate-900">
            {stats.topLanguage}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Pending Invites</span>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
              <Mail className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{stats.pendingInvites}</p>
        </div>
      </div>

      {/* Pending Invitations */}
      {pendingInvitations.length > 0 && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-900">
            <Mail className="h-4 w-4 text-indigo-600" />
            Pending Project Invitations ({pendingInvitations.length})
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {pendingInvitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between rounded-lg border border-indigo-100 bg-white px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {inv.project?.name || 'Shared Project'}
                  </p>
                  <p className="text-xs text-slate-500">
                    Role: <span className="font-medium capitalize">{inv.role}</span> • Invited by{' '}
                    {inv.inviter?.name || inv.inviteeEmail}
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  Pending
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => {
              clearError();
              fetchProjects({ limit: 12, sortBy, sortOrder: sortBy === 'name' ? 'asc' : 'desc' });
            }}
            className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-xs font-medium text-red-700 shadow-xs hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Projects Section Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Recent Workspaces</h2>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-64"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updatedAt' | 'createdAt' | 'name')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="updatedAt">Recently updated</option>
            <option value="createdAt">Newest created</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Project Grid or Empty State */}
      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white py-14 text-center">
          <div className="rounded-full bg-slate-100 p-3 text-slate-400">
            <FolderOpen className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {searchQuery ? 'No matching projects' : 'No projects yet'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {searchQuery
              ? `No projects matched "${searchQuery}". Try a different search term.`
              : 'Create your first collaborative workspace to start coding with your team.'}
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsCreateModalOpen(true)} size="sm" className="mt-5">
              <Plus className="mr-1.5 h-4 w-4" />
              Create Project
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const langBadge =
              LANGUAGE_BADGE_COLORS[project.defaultLanguage] ||
              'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <div
                key={project.id}
                onClick={() => navigate(`/workspace/${project.id}`)}
                className="group relative flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-base font-semibold text-slate-900 group-hover:text-indigo-600">
                      {project.name}
                    </h3>
                    <div
                      className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setEditingProject(project)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="Edit project"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProject(project)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete project"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm text-slate-600">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-medium capitalize ${langBadge}`}
                    >
                      {project.defaultLanguage}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      {project.visibility === 'public' ? (
                        <Globe className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      <span className="capitalize">{project.visibility}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span>{project.fileCount} files</span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <ProjectFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateProject}
        isSubmitting={isSubmitting}
      />

      {/* Edit Project Modal */}
      <ProjectFormModal
        isOpen={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        onSubmit={handleUpdateProject}
        initialProject={editingProject}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        title="Delete Project"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-slate-900">{deletingProject?.name}</span>? This
            action permanently removes the project and all its files.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeletingProject(null)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
              isLoading={isSubmitting}
            >
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
