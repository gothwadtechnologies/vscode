import React from 'react';
import { 
  Files, 
  Search, 
  GitBranch, 
  Play, 
  Settings, 
  User,
  Layout,
  Terminal,
  Github
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ActivityBarProps {
  onTogglePreview: () => void;
  showPreview: boolean;
  activeTab: 'explorer' | 'github';
  onTabChange: (tab: 'explorer' | 'github') => void;
}

export const ActivityBar: React.FC<ActivityBarProps> = ({ 
  onTogglePreview, 
  showPreview,
  activeTab,
  onTabChange
}) => {
  return (
    <div className="w-12 bg-[#333333] flex flex-col items-center py-2 gap-4 border-r border-[#1e1e1e] select-none">
      <div 
        className={cn(
          "p-2 cursor-pointer transition-colors border-l-2",
          activeTab === 'explorer' ? "text-white border-white" : "text-[#858585] hover:text-white border-transparent"
        )}
        onClick={() => onTabChange('explorer')}
        title="Explorer"
      >
        <Files className="w-6 h-6" />
      </div>
      <div 
        className={cn(
          "p-2 cursor-pointer transition-colors border-l-2",
          activeTab === 'github' ? "text-white border-white" : "text-[#858585] hover:text-white border-transparent"
        )}
        onClick={() => onTabChange('github')}
        title="GitHub"
      >
        <Github className="w-6 h-6" />
      </div>
      <div className="p-2 text-[#858585] hover:text-white cursor-pointer border-l-2 border-transparent">
        <Search className="w-6 h-6" />
      </div>
      <div className="p-2 text-[#858585] hover:text-white cursor-pointer">
        <GitBranch className="w-6 h-6" />
      </div>
      <div className="p-2 text-[#858585] hover:text-white cursor-pointer">
        <Play className="w-6 h-6" />
      </div>
      <div 
        className={cn(
          "p-2 cursor-pointer transition-colors",
          showPreview ? "text-white" : "text-[#858585] hover:text-white"
        )}
        onClick={onTogglePreview}
        title="Toggle Preview"
      >
        <Layout className="w-6 h-6" />
      </div>
      
      <div className="mt-auto flex flex-col gap-4 mb-2">
        <div className="p-2 text-[#858585] hover:text-white cursor-pointer">
          <User className="w-6 h-6" />
        </div>
        <div className="p-2 text-[#858585] hover:text-white cursor-pointer">
          <Settings className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

export const StatusBar: React.FC = () => {
  return (
    <div className="h-6 bg-[#007acc] text-white flex items-center px-3 text-[11px] justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 hover:bg-[#1f8ad2] px-1 cursor-pointer">
          <GitBranch className="w-3 h-3" />
          <span>main*</span>
        </div>
        <div className="hover:bg-[#1f8ad2] px-1 cursor-pointer">
          0 Errors, 0 Warnings
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="hover:bg-[#1f8ad2] px-1 cursor-pointer">
          UTF-8
        </div>
        <div className="hover:bg-[#1f8ad2] px-1 cursor-pointer">
          Spaces: 4
        </div>
        <div className="hover:bg-[#1f8ad2] px-1 cursor-pointer">
          TypeScript JSX
        </div>
      </div>
    </div>
  );
};
