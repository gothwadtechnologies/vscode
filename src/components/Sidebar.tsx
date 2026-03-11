import React from 'react';
import { File, Folder, ChevronRight, ChevronDown } from 'lucide-react';
import { FileNode } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  files: FileNode[];
  activeFileId?: string;
  onFileSelect: (file: FileNode) => void;
  onToggleFolder: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  files,
  activeFileId,
  onFileSelect,
  onToggleFolder,
}) => {
  const renderTree = (parentId?: string, depth = 0) => {
    return files
      .filter((file) => file.parentId === parentId)
      .map((file) => (
        <div key={file.id}>
          <div
            className={cn(
              "flex items-center py-1 px-2 cursor-pointer hover:bg-[#2a2d2e] transition-colors",
              activeFileId === file.id && "bg-[#37373d] text-white",
              "text-[#cccccc]"
            )}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={() => {
              if (file.type === 'directory') {
                onToggleFolder(file.id);
              } else {
                onFileSelect(file);
              }
            }}
          >
            {file.type === 'directory' ? (
              <>
                {file.isOpen ? (
                  <ChevronDown className="w-4 h-4 mr-1" />
                ) : (
                  <ChevronRight className="w-4 h-4 mr-1" />
                )}
                <Folder className="w-4 h-4 mr-2 text-[#dcb67a]" />
              </>
            ) : (
              <>
                <File className="w-4 h-4 mr-2 text-[#519aba]" />
              </>
            )}
            <span className="text-sm truncate">{file.name}</span>
          </div>
          {file.type === 'directory' && file.isOpen && renderTree(file.id, depth + 1)}
        </div>
      ));
  };

  return (
    <div className="w-64 bg-[#252526] h-full border-r border-[#1e1e1e] flex flex-col overflow-hidden select-none">
      <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#858585] flex justify-between items-center">
        <span>Explorer</span>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {renderTree(undefined)}
      </div>
    </div>
  );
};
