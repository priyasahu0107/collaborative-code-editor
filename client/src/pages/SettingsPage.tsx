import { useState } from 'react';
import { format } from 'date-fns';
import { User, Shield, Sliders, Check, LogOut } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/ui/Button';

const PREFS_STORAGE_KEY = 'cce_editor_preferences';

interface EditorPreferences {
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
}

function loadPreferences(): EditorPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      return { fontSize: 14, tabSize: 2, wordWrap: true, minimap: false, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage errors
  }
  return { fontSize: 14, tabSize: 2, wordWrap: true, minimap: false };
}

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const [prefs, setPrefs] = useState<EditorPreferences>(loadPreferences);
  const [saved, setSaved] = useState(false);

  const handleSavePrefs = () => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile, editor preferences, and active session.
        </p>
      </div>

      {/* Account Profile */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <User className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Account Profile</h2>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Full Name</p>
            <p className="mt-1 text-sm font-medium text-slate-900">{user?.name || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Email Address
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">{user?.email || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">User ID</p>
            <p className="mt-1 font-mono text-xs text-slate-600">{user?.id || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Member Since
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {user?.createdAt ? format(new Date(user.createdAt), 'PPP') : '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Editor Preferences */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Editor Preferences</h2>
          </div>
          {saved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Font Size (px)</label>
            <select
              value={prefs.fontSize}
              onChange={(e) => setPrefs((p) => ({ ...p, fontSize: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {[12, 13, 14, 15, 16, 18].map((size) => (
                <option key={size} value={size}>
                  {size}px
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Tab Size</label>
            <select
              value={prefs.tabSize}
              onChange={(e) => setPrefs((p) => ({ ...p, tabSize: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {[2, 4].map((tab) => (
                <option key={tab} value={tab}>
                  {tab} spaces
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={prefs.wordWrap}
              onChange={(e) => setPrefs((p) => ({ ...p, wordWrap: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Enable word wrap in editor</span>
          </label>

          <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={prefs.minimap}
              onChange={(e) => setPrefs((p) => ({ ...p, minimap: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Show code minimap</span>
          </label>
        </div>

        <div className="mt-5 flex justify-end">
          <Button size="sm" onClick={handleSavePrefs}>
            Save Preferences
          </Button>
        </div>
      </section>

      {/* Session */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <Shield className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Session & Security</h2>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Current Session</p>
            <p className="text-xs text-slate-500">
              Signed in via HTTP-only JWT cookie as {user?.email}.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="mr-1.5 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </section>
    </div>
  );
}
