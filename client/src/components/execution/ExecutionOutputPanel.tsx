/**
 * Execution output panel component
 */

import { useEffect, useState } from 'react';
import { useExecutionStore } from '../../stores/executionStore';
import { X, Play, AlertCircle, CheckCircle2, Clock, Terminal } from 'lucide-react';
import { Button } from '../ui/Button';

interface ExecutionOutputPanelProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  fileId?: string;
  language: string;
  code: string;
}

export default function ExecutionOutputPanel({
  isOpen,
  onClose,
  projectId,
  fileId,
  language,
  code,
}: ExecutionOutputPanelProps) {
  const { isExecuting, result, error, execute, clearResult, clearError } = useExecutionStore();
  const [stdin, setStdin] = useState('');

  useEffect(() => {
    if (isOpen) {
      useExecutionStore.getState().loadLanguages();
    }
  }, [isOpen]);

  const handleRun = async () => {
    await execute(projectId, fileId, language, code, stdin || undefined);
  };

  const handleClose = () => {
    clearResult();
    clearError();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="flex h-full flex-col border-t border-slate-200 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">Execution Output</h3>
          <span className="rounded bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-700">
            {language}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Optional stdin..."
            className="hidden rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none sm:block"
          />
          <Button size="sm" onClick={handleRun} isLoading={isExecuting} disabled={!code.trim()}>
            <Play className="mr-1.5 h-3.5 w-3.5" />
            Run {language}
          </Button>
          <button
            type="button"
            onClick={handleClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            title="Close output"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Output area */}
      <div className="flex-1 overflow-auto p-4 font-mono text-sm">
        {error && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-sans text-sm font-semibold">Execution Runtime Notice</p>
                <p className="mt-1 font-sans text-xs text-amber-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 font-sans text-xs">
              <div className="flex items-center gap-1">
                {result.exitCode === 0 ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                )}
                <span className={result.exitCode === 0 ? 'text-emerald-700' : 'text-red-700'}>
                  Exit Code: {result.exitCode}
                </span>
              </div>
              <div className="flex items-center gap-1 text-slate-600">
                <Clock className="h-4 w-4" />
                <span>{(result.executionTime / 1000).toFixed(2)}s</span>
              </div>
              {result.timedOut && (
                <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">
                  Timed Out
                </span>
              )}
            </div>

            {result.stdout && (
              <div>
                <h4 className="mb-1.5 font-sans text-xs font-semibold text-slate-600">Output</h4>
                <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-slate-100">
                  {result.stdout}
                </pre>
              </div>
            )}

            {result.stderr && (
              <div>
                <h4 className="mb-1.5 font-sans text-xs font-semibold text-red-600">Errors</h4>
                <pre className="overflow-x-auto rounded-lg border border-red-200 bg-red-50 p-3 text-red-900">
                  {result.stderr}
                </pre>
              </div>
            )}

            {!result.stdout && !result.stderr && result.exitCode === 0 && (
              <div className="font-sans text-sm text-slate-500">
                Program executed successfully with no output.
              </div>
            )}
          </div>
        )}

        {!result && !error && !isExecuting && (
          <div className="flex h-full items-center justify-center font-sans text-sm text-slate-500">
            Click <strong className="mx-1 text-slate-700">Run {language}</strong> to execute the
            current file.
          </div>
        )}
      </div>
    </div>
  );
}
