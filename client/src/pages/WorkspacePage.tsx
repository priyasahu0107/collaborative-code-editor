import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProjectStore } from '../stores/projectStore';
import { useFileStore } from '../stores/fileStore';
import { useEditorStore } from '../stores/editorStore';
import { useExecutionStore } from '../stores/executionStore';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import FileExplorer from '../components/editor/FileExplorer';
import CodeEditor from '../components/editor/CodeEditor';
import EditorTabs from '../components/editor/EditorTabs';
import LivePreviewPanel from '../components/editor/LivePreviewPanel';
import ChatPanel from '../components/chat/ChatPanel';
import InviteCollaboratorDialog from '../components/collaboration/InviteCollaboratorDialog';
import ExecutionOutputPanel from '../components/execution/ExecutionOutputPanel';
import { inferLanguageFromFilename } from '../utils/monacoSnippets';
import { MessageSquare, Users, Play, Eye } from 'lucide-react';

export default function WorkspacePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const {
    currentProject,
    fetchProject,
    isLoading: projectLoading,
    error: projectError,
  } = useProjectStore();
  const { fetchFiles } = useFileStore();
  const { openFiles, activeFileId } = useEditorStore();
  const { execute } = useExecutionStore();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [executionOpen, setExecutionOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewRefreshSignal, setPreviewRefreshSignal] = useState(0);
  const [activeLanguage, setActiveLanguage] = useState<string>('javascript');

  useEffect(() => {
    if (projectId) {
      fetchProject(projectId);
      fetchFiles(projectId, { recursive: true });
    }
  }, [projectId, fetchProject, fetchFiles]);

  const activeFile = openFiles.find((f) => f.id === activeFileId);

  useEffect(() => {
    if (activeFile) {
      const lang =
        activeFile.language || inferLanguageFromFilename(activeFile.name, 'javascript');
      setActiveLanguage(lang);
      if (lang === 'html' || lang === 'css') {
        setPreviewOpen(true);
        setExecutionOpen(false);
      } else {
        setPreviewOpen(false);
      }
    }
  }, [activeFile?.id]);

  if (projectLoading && !currentProject) {
    return <LoadingState />;
  }

  if (projectError) {
    return <ErrorState message={projectError} />;
  }

  if (!currentProject) {
    return <ErrorState message="Project not found" />;
  }

  const isWebPreviewLanguage = activeLanguage === 'html' || activeLanguage === 'css';

  const handleRunCode = async () => {
    if (!projectId || !activeFile) return;
    setExecutionOpen(true);
    setPreviewOpen(false);
    await execute(projectId, activeFile.id, activeLanguage, activeFile.content);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-64 shrink-0 border-r border-slate-200 bg-white">
            <FileExplorer projectId={projectId!} />
          </div>
        )}

        {/* Main Editor + Preview Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Toolbar */}
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
              >
                {sidebarOpen ? '◀' : '▶'}
              </button>
              <span className="ml-2 text-sm font-medium text-slate-800">
                {currentProject.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setInviteDialogOpen(true)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
                title="Invite Collaborator"
              >
                <Users className="h-4 w-4" />
                <span>Invite</span>
              </button>

              <button
                onClick={() => setChatOpen(!chatOpen)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm ${
                  chatOpen
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="Toggle Chat"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Chat</span>
              </button>

              {activeFile && isWebPreviewLanguage && (
                <button
                  onClick={() => {
                    setPreviewOpen(true);
                    setPreviewRefreshSignal((n) => n + 1);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
                    previewOpen
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                  title="Open or refresh Live Preview"
                >
                  <Eye className="h-4 w-4" />
                  <span>Live Preview</span>
                </button>
              )}

              {activeFile && !isWebPreviewLanguage && (
                <button
                  onClick={handleRunCode}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                  title={`Run ${activeLanguage}`}
                >
                  <Play className="h-4 w-4" />
                  <span>Run</span>
                </button>
              )}
            </div>
          </div>

          {/* Editor Tabs */}
          {openFiles.length > 0 && <EditorTabs />}

          {/* Split Editor + Live Preview */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            <div className="min-w-0 flex-1 overflow-hidden">
              {activeFile ? (
                <CodeEditor
                  projectId={projectId!}
                  fileId={activeFile.id}
                  fileName={activeFile.name}
                  language={activeFile.language}
                  initialContent={activeFile.content}
                  version={activeFile.version}
                  onLanguageChange={(lang) => {
                    setActiveLanguage(lang);
                    if (lang === 'html' || lang === 'css') {
                      setPreviewOpen(true);
                      setExecutionOpen(false);
                    }
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-50">
                  <div className="text-center">
                    <p className="text-base text-slate-500">Select a file to start editing</p>
                  </div>
                </div>
              )}
            </div>

            {activeFile && isWebPreviewLanguage && previewOpen && (
              <div className="w-1/2 min-w-[320px] shrink-0">
                <LivePreviewPanel
                  projectId={projectId!}
                  fileName={activeFile.name}
                  language={activeLanguage}
                  content={activeFile.content}
                  refreshSignal={previewRefreshSignal}
                  onClose={() => setPreviewOpen(false)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Chat Panel */}
        {chatOpen && projectId && (
          <div className="w-80 shrink-0">
            <ChatPanel
              projectId={projectId}
              isOpen={chatOpen}
              onClose={() => setChatOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Execution Output Panel */}
      {executionOpen && projectId && activeFile && (
        <div className="h-64 shrink-0">
          <ExecutionOutputPanel
            isOpen={executionOpen}
            onClose={() => setExecutionOpen(false)}
            projectId={projectId}
            fileId={activeFile.id}
            language={activeLanguage}
            code={activeFile.content}
          />
        </div>
      )}

      {/* Invite Dialog */}
      {projectId && (
        <InviteCollaboratorDialog
          projectId={projectId}
          isOpen={inviteDialogOpen}
          onClose={() => setInviteDialogOpen(false)}
        />
      )}
    </div>
  );
}
