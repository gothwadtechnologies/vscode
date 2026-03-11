import React, { useState, useEffect } from 'react';
import { Github, Loader2, Import, ExternalLink, LogOut } from 'lucide-react';
import { GithubRepo, FileNode } from '../types';

interface GithubViewProps {
  user: any;
  onLogin: () => void;
  onLogout: () => void;
  onImportRepo: (repo: GithubRepo) => void;
}

export const GithubView: React.FC<GithubViewProps> = ({ user, onLogin, onLogout, onImportRepo }) => {
  const [repos, setRepos] = useState<GithubRepo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchRepos();
    }
  }, [user]);

  const fetchRepos = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/github/repos');
      if (res.ok) {
        const data = await res.json();
        setRepos(data);
      }
    } catch (err) {
      console.error('Failed to fetch repos', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full text-center gap-4">
        <Github className="w-12 h-12 opacity-20" />
        <h3 className="text-sm font-medium">Connect to GitHub</h3>
        <p className="text-xs text-[#858585]">
          Sign in to access your repositories and push changes directly from CloudCode.
        </p>
        <button
          onClick={onLogin}
          className="mt-2 bg-[#24292e] hover:bg-[#2c3137] text-white px-4 py-2 rounded text-sm flex items-center gap-2 transition-colors"
        >
          <Github className="w-4 h-4" />
          Sign in with GitHub
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-[#1e1e1e] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={user.avatar_url} className="w-6 h-6 rounded-full" alt="avatar" />
          <span className="text-xs font-medium truncate max-w-[100px]">{user.login}</span>
        </div>
        <button onClick={onLogout} className="text-[#858585] hover:text-white" title="Logout">
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
        <div className="px-2 py-1 text-[10px] uppercase font-bold text-[#858585] flex justify-between items-center">
          <span>Your Repositories</span>
          {loading && <Loader2 className="w-3 h-3 animate-spin" />}
        </div>
        
        {repos.map((repo) => (
          <div
            key={repo.id}
            className="group p-2 rounded hover:bg-[#2a2d2e] cursor-pointer border border-transparent hover:border-[#454545] transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-[#cccccc] truncate">{repo.name}</span>
              <a 
                href={repo.html_url} 
                target="_blank" 
                rel="noreferrer"
                className="opacity-0 group-hover:opacity-100 text-[#858585] hover:text-white"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[10px] text-[#858585] line-clamp-1 mb-2">
              {repo.description || 'No description'}
            </p>
            <button
              onClick={() => onImportRepo(repo)}
              className="w-full py-1 bg-[#37373d] hover:bg-[#454545] text-white rounded text-[10px] flex items-center justify-center gap-1 transition-colors"
            >
              <Import className="w-3 h-3" />
              Import to Editor
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
