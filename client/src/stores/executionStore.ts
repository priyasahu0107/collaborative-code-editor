/**
 * Execution store for managing code execution state
 */

import { create } from 'zustand';
import {
  ExecutionResult,
  Language,
  executeCode,
  getSupportedLanguages,
} from '../services/execution.service';

interface ExecutionState {
  isExecuting: boolean;
  result: ExecutionResult | null;
  error: string | null;
  languages: Language[];
  selectedLanguage: string;

  execute: (
    projectId: string,
    fileId: string | undefined,
    language: string,
    code: string,
    stdin?: string
  ) => Promise<void>;
  clearResult: () => void;
  clearError: () => void;
  loadLanguages: () => Promise<void>;
  setSelectedLanguage: (language: string) => void;
}

function runJavaScriptInWorker(code: string): Promise<ExecutionResult> {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const workerSource = `
      const logs = [];
      const errors = [];
      const formatArg = (arg) => {
        if (typeof arg === 'string') return arg;
        try { return JSON.stringify(arg); } catch { return String(arg); }
      };
      console.log = (...args) => logs.push(args.map(formatArg).join(' '));
      console.info = console.log;
      console.warn = (...args) => logs.push('[warn] ' + args.map(formatArg).join(' '));
      console.error = (...args) => errors.push(args.map(formatArg).join(' '));
      self.onmessage = (e) => {
        try {
          const fn = new Function(e.data);
          fn();
          self.postMessage({ stdout: logs.join('\\n'), stderr: errors.join('\\n'), exitCode: 0 });
        } catch (err) {
          errors.push(err && err.stack ? err.stack : String(err));
          self.postMessage({ stdout: logs.join('\\n'), stderr: errors.join('\\n'), exitCode: 1 });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timeoutId = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: 'Execution timed out after 5000ms',
        exitCode: 124,
        executionTime: Math.round(performance.now() - startTime),
        timedOut: true,
      });
    }, 5000);

    worker.onmessage = (e) => {
      clearTimeout(timeoutId);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: e.data.stdout || '',
        stderr: e.data.stderr || '',
        exitCode: e.data.exitCode ?? 0,
        executionTime: Math.round(performance.now() - startTime),
        timedOut: false,
      });
    };

    worker.onerror = (err) => {
      clearTimeout(timeoutId);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: err.message || 'Worker execution error',
        exitCode: 1,
        executionTime: Math.round(performance.now() - startTime),
        timedOut: false,
      });
    };

    worker.postMessage(code);
  });
}

export const useExecutionStore = create<ExecutionState>((set) => ({
  isExecuting: false,
  result: null,
  error: null,
  languages: [],
  selectedLanguage: 'javascript',

  execute: async (projectId, fileId, language, code, stdin) => {
    set({ isExecuting: true, error: null, result: null });

    try {
      const result = await executeCode({
        projectId,
        fileId,
        language,
        code,
        stdin,
      });

      set({ result, isExecuting: false });
    } catch (error: unknown) {
      // For JavaScript, fall back to sandboxed browser Web Worker execution if server sandbox is disabled
      if (language === 'javascript') {
        const workerResult = await runJavaScriptInWorker(code);
        set({ result: workerResult, isExecuting: false, error: null });
        return;
      }

      const errorMessage =
        error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
          ? error.message
          : 'Execution failed';
      set({ error: errorMessage, isExecuting: false });
    }
  },

  clearResult: () => set({ result: null }),
  clearError: () => set({ error: null }),

  loadLanguages: async () => {
    try {
      const languages = await getSupportedLanguages();
      set({ languages });
    } catch (error) {
      console.error('Failed to load languages:', error);
    }
  },

  setSelectedLanguage: (language) => set({ selectedLanguage: language }),
}));
