import React from 'react';
import Editor from '@monaco-editor/react';
import { FileNode } from '../types';

interface EditorAreaProps {
  file?: FileNode;
  onContentChange: (id: string, content: string) => void;
}

export const EditorArea: React.FC<EditorAreaProps> = ({ file, onContentChange }) => {
  if (!file) {
    return (
      <div className="flex-1 bg-[#1e1e1e] flex items-center justify-center text-[#858585] flex-col gap-4">
        <div className="text-6xl opacity-10">CloudCode</div>
        <p className="text-sm">Select a file to start editing</p>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full overflow-hidden">
      <Editor
        height="100%"
        theme="vs-dark"
        path={file.name}
        defaultLanguage={file.language}
        defaultValue={file.content}
        value={file.content}
        onChange={(value) => onContentChange(file.id, value || '')}
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 10 },
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        }}
      />
    </div>
  );
};
