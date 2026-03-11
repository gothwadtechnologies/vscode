import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { EditorArea } from './components/EditorArea';
import { Tabs } from './components/Tabs';
import { ActivityBar, StatusBar } from './components/Layout';
import { Preview } from './components/Preview';
import { GithubView } from './components/GithubView';
import { FileNode, INITIAL_FILES, GithubRepo } from './types';
import { Github, CloudUpload, Loader2 } from 'lucide-react';

export default function App() {
  const [files, setFiles] = useState<FileNode[]>(INITIAL_FILES);
  const [openFileIds, setOpenFileIds] = useState<string[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | undefined>();
  const [showPreview, setShowPreview] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'explorer' | 'github'>('explorer');
  const [user, setUser] = useState<any>(null);
  const [currentRepo, setCurrentRepo] = useState<GithubRepo | null>(null);
  const [pushing, setPushing] = useState(false);

  // Check if user is logged in
  const checkUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/github/user');
      const data = await res.json();
      setUser(data.user);
    } catch (err) {
      console.error('Failed to check user', err);
    }
  }, []);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  // Handle OAuth Success
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        checkUser();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [checkUser]);

  const handleLogin = async () => {
    const res = await fetch('/api/auth/github/url');
    const { url } = await res.json();
    window.open(url, 'github_oauth', 'width=600,height=700');
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setCurrentRepo(null);
  };

  const handleImportRepo = async (repo: GithubRepo) => {
    try {
      const res = await fetch(`/api/github/repo/${repo.owner.login}/${repo.name}/contents`);
      if (res.ok) {
        const contents = await res.json();
        // For simplicity, we only import top-level files for now
        const newFiles: FileNode[] = contents
          .filter((item: any) => item.type === 'file')
          .map((item: any, index: number) => ({
            id: `github-${item.sha}`,
            name: item.name,
            type: 'file',
            language: item.name.split('.').pop(),
            content: '', // Will load on select
            sha: item.sha,
          }));
        
        setFiles(newFiles);
        setCurrentRepo(repo);
        setActiveSidebarTab('explorer');
        setOpenFileIds([]);
        setActiveFileId(undefined);
      }
    } catch (err) {
      console.error('Failed to import repo', err);
    }
  };

  // Load file content when selected if it's empty (for GitHub files)
  useEffect(() => {
    const loadGithubContent = async () => {
      if (activeFileId?.startsWith('github-') && currentRepo) {
        const activeFile = files.find(f => f.id === activeFileId);
        if (activeFile && !activeFile.content) {
          try {
            const res = await fetch(`/api/github/repo/${currentRepo.owner.login}/${currentRepo.name}/contents?path=${activeFile.name}`);
            const data = await res.json();
            const content = atob(data.content);
            setFiles(files.map(f => f.id === activeFileId ? { ...f, content, sha: data.sha } : f));
          } catch (err) {
            console.error('Failed to load github content', err);
          }
        }
      }
    };
    loadGithubContent();
  }, [activeFileId, currentRepo, files]);

  const handlePush = async () => {
    if (!activeFileId || !currentRepo || !user) return;
    const file = files.find(f => f.id === activeFileId);
    if (!file) return;

    setPushing(true);
    try {
      const res = await fetch(`/api/github/repo/${currentRepo.owner.login}/${currentRepo.name}/push`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: file.name,
          message: `Update ${file.name} via CloudCode`,
          content: file.content,
          sha: file.sha,
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setFiles(files.map(f => f.id === activeFileId ? { ...f, sha: data.content.sha } : f));
        alert('Changes pushed successfully!');
      } else {
        const err = await res.json();
        alert(`Failed to push: ${err.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Push error', err);
      alert('Failed to push changes');
    } finally {
      setPushing(false);
    }
  };

  // Open a file
  const handleFileSelect = (file: FileNode) => {
    if (!openFileIds.includes(file.id)) {
      setOpenFileIds([...openFileIds, file.id]);
    }
    setActiveFileId(file.id);
  };

  // Close a tab
  const handleCloseTab = (id: string) => {
    const newOpenIds = openFileIds.filter(fid => fid !== id);
    setOpenFileIds(newOpenIds);
    
    if (activeFileId === id) {
      setActiveFileId(newOpenIds.length > 0 ? newOpenIds[newOpenIds.length - 1] : undefined);
    }
  };

  // Toggle folder expansion
  const handleToggleFolder = (id: string) => {
    setFiles(files.map(f => 
      f.id === id ? { ...f, isOpen: !f.isOpen } : f
    ));
  };

  // Update file content
  const handleContentChange = (id: string, content: string) => {
    setFiles(files.map(f => 
      f.id === id ? { ...f, content } : f
    ));
  };

  const activeFile = files.find(f => f.id === activeFileId);
  const openFiles = files.filter(f => openFileIds.includes(f.id));

  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e] text-[#cccccc] font-sans overflow-hidden">
      {/* Top Menu Bar (Simplified) */}
      <div className="h-8 bg-[#3c3c3c] flex items-center px-4 text-xs gap-4 select-none">
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">File</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">Edit</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">Selection</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">View</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">Go</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">Run</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">Terminal</div>
        <div className="hover:bg-[#505050] px-2 py-1 rounded cursor-pointer">Help</div>
        <div className="flex-1 text-center text-[#858585]">
          {activeFile ? `${activeFile.name} - CloudCode` : 'CloudCode Editor'}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <ActivityBar 
          onTogglePreview={() => setShowPreview(!showPreview)} 
          showPreview={showPreview} 
          activeTab={activeSidebarTab}
          onTabChange={setActiveSidebarTab}
        />
        
        {activeSidebarTab === 'explorer' ? (
          <Sidebar 
            files={files} 
            activeFileId={activeFileId}
            onFileSelect={handleFileSelect}
            onToggleFolder={handleToggleFolder}
          />
        ) : (
          <div className="w-64 bg-[#252526] h-full border-r border-[#1e1e1e]">
            <GithubView 
              user={user} 
              onLogin={handleLogin} 
              onLogout={handleLogout}
              onImportRepo={handleImportRepo}
            />
          </div>
        )}
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between bg-[#252526] pr-4">
            <Tabs 
              openFiles={openFiles}
              activeFileId={activeFileId}
              onSelect={setActiveFileId}
              onClose={handleCloseTab}
            />
            {currentRepo && activeFileId && (
              <button
                onClick={handlePush}
                disabled={pushing}
                className="flex items-center gap-2 bg-[#0e639c] hover:bg-[#1177bb] disabled:opacity-50 text-white px-3 py-1 rounded text-xs transition-colors"
              >
                {pushing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CloudUpload className="w-3 h-3" />}
                Push to GitHub
              </button>
            )}
          </div>
          <EditorArea 
            file={activeFile}
            onContentChange={handleContentChange}
          />
        </div>

        {showPreview && <Preview files={files} />}
      </div>

      <StatusBar />
    </div>
  );
}
