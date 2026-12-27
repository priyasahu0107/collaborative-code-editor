import { useEffect, useMemo, useState } from 'react';
import {
  Eye,
  RefreshCw,
  ExternalLink,
  X,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';
import { useEditorStore } from '../../stores/editorStore';
import { useFileStore } from '../../stores/fileStore';
import { fileService } from '../../services/file.service';

interface LivePreviewPanelProps {
  projectId: string;
  fileName: string;
  language: string;
  content: string;
  refreshSignal?: number;
  onClose: () => void;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile';

const VIEWPORT_WIDTHS: Record<ViewportSize, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

function injectStyles(html: string, css: string): string {
  if (!css.trim()) return html;
  const styleTag = `<style>\n${css}\n</style>`;
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${styleTag}\n</head>`);
  }
  if (/<body[^>]*>/i.test(html)) {
    return html.replace(/<body([^>]*)>/i, `${styleTag}\n<body$1>`);
  }
  return `${styleTag}\n${html}`;
}

export default function LivePreviewPanel({
  projectId,
  fileName,
  language,
  content,
  refreshSignal = 0,
  onClose,
}: LivePreviewPanelProps) {
  const { openFiles } = useEditorStore();
  const { files } = useFileStore();
  const [projectFileContents, setProjectFileContents] = useState<Record<string, string>>({});
  const [debouncedHtml, setDebouncedHtml] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [viewport, setViewport] = useState<ViewportSize>('desktop');

  // Fetch any unopened .css / .html files in the project so CSS classes always work in preview
  useEffect(() => {
    const relevantFiles = files.filter(
      (f) =>
        f.type === 'file' &&
        /\.(css|html|htm)$/i.test(f.name) &&
        !openFiles.some((open) => open.id === f.id)
    );

    if (relevantFiles.length === 0) return;

    let cancelled = false;
    Promise.all(
      relevantFiles.map(async (f) => {
        try {
          const res = await fileService.getFile(projectId, f.id);
          return [f.id, res.data.content || ''] as const;
        } catch {
          return null;
        }
      })
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, string> = {};
      for (const entry of entries) {
        if (entry) next[entry[0]] = entry[1];
      }
      setProjectFileContents((prev) => ({ ...prev, ...next }));
    });

    return () => {
      cancelled = true;
    };
  }, [projectId, files, openFiles, refreshKey]);

  const combinedDocument = useMemo(() => {
    // Gather all CSS files in project (prefer live openFiles content, fallback to fetched content)
    const cssParts: string[] = [];
    for (const f of files) {
      if (f.type === 'file' && f.name.toLowerCase().endsWith('.css') && f.name !== fileName) {
        const open = openFiles.find((o) => o.id === f.id);
        const cssContent = open ? open.content : projectFileContents[f.id];
        if (cssContent) cssParts.push(cssContent);
      }
    }
    // Also include any open CSS files not yet in files list
    for (const o of openFiles) {
      if (
        o.name.toLowerCase().endsWith('.css') &&
        o.name !== fileName &&
        !files.some((f) => f.id === o.id)
      ) {
        cssParts.push(o.content);
      }
    }

    if (language === 'css') {
      const openHtmlFile = openFiles.find((f) => /\.(html|htm)$/i.test(f.name));
      const projectHtmlFile = !openHtmlFile
        ? files.find((f) => f.type === 'file' && /\.(html|htm)$/i.test(f.name))
        : undefined;
      const htmlContent =
        openHtmlFile?.content ??
        (projectHtmlFile ? projectFileContents[projectHtmlFile.id] : undefined);

      if (htmlContent !== undefined) {
        const allCss = [...cssParts, content].join('\n');
        return injectStyles(htmlContent, allCss);
      }

      return [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="UTF-8" />',
        '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        `<style>\n${content}\n</style>`,
        '</head>',
        '<body>',
        '<div class="preview-container">',
        '<h1>CSS Live Preview</h1>',
        `<p>Editing <strong>${fileName}</strong>. Create or open an HTML file to preview with your own markup.</p>`,
        '<button type="button">Sample Button</button>',
        '</div>',
        '</body>',
        '</html>',
      ].join('\n');
    }

    // HTML file: inject all project CSS files (strip broken relative <link href="*.css"> if inlined)
    const allCss = cssParts.join('\n');
    return injectStyles(content || '', allCss);
  }, [content, fileName, language, openFiles, files, projectFileContents]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedHtml(combinedDocument);
    }, 200);
    return () => clearTimeout(timer);
  }, [combinedDocument]);

  useEffect(() => {
    if (refreshSignal > 0) {
      setRefreshKey((k) => k + 1);
    }
  }, [refreshSignal]);

  const handleOpenInNewTab = () => {
    const blob = new Blob([combinedDocument], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  return (
    <div className="flex h-full flex-col border-l border-slate-200 bg-white">
      {/* Preview Toolbar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-indigo-600" />
          <span className="text-xs font-semibold text-slate-800">Live Preview</span>
          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
            Live
          </span>
        </div>

        <div className="flex items-center gap-1">
          <div className="mr-1 flex rounded-md border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`rounded p-1 ${
                viewport === 'desktop'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Desktop view"
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              className={`rounded p-1 ${
                viewport === 'tablet'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Tablet view (768px)"
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`rounded p-1 ${
                viewport === 'mobile'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Mobile view (375px)"
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
            title="Refresh preview"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleOpenInNewTab}
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
            title="Open in new tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            title="Close preview"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Sandboxed Iframe */}
      <div className="flex flex-1 justify-center overflow-auto bg-slate-100 p-2">
        <iframe
          key={refreshKey}
          title="Live Preview"
          sandbox="allow-scripts"
          srcDoc={debouncedHtml}
          style={{ width: VIEWPORT_WIDTHS[viewport] }}
          className="h-full rounded border border-slate-200 bg-white shadow-xs transition-all"
        />
      </div>
    </div>
  );
}
