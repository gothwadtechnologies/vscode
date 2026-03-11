import React from 'react';
import { X, FileCode } from 'lucide-react';
import { FileNode } from '../types';
import { cn } from '../lib/utils';

interface TabsProps {
  openFiles: FileNode[];
  activeFileId?: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ openFiles, activeFileId, onSelect, onClose }) => {
  return (
    <div className="flex bg-[#252526] h-9 overflow-x-auto no-scrollbar border-b border-[#1e1e1e]">
      {openFiles.map((file) => (
        <div
          key={file.id}
          className={cn(
            "flex items-center px-3 min-w-[120px] max-w-[200px] border-r border-[#1e1e1e] cursor-pointer group transition-colors",
            activeFileId === file.id ? "bg-[#1e1e1e] text-white" : "bg-[#2d2d2d] text-[#969696] hover:bg-[#2a2d2e]"
          )}
          onClick={() => onSelect(file.id)}
        >
          <FileCode className="w-4 h-4 mr-2 shrink-0" />
          <span className="text-sm truncate flex-1">{file.name}</span>
          <button
            className={cn(
              "ml-2 p-0.5 rounded hover:bg-[#454545] opacity-0 group-hover:opacity-100 transition-opacity",
              activeFileId === file.id && "opacity-100"
            )}
            onClick={(e) => {
              e.stopPropagation();
              onClose(file.id);
            }}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
};
