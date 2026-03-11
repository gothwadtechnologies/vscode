import React, { useMemo } from 'react';
import { FileNode } from '../types';
import { Eye, RefreshCw } from 'lucide-react';

interface PreviewProps {
  files: FileNode[];
}

export const Preview: React.FC<PreviewProps> = ({ files }) => {
  const combinedDoc = useMemo(() => {
    const htmlFile = files.find(f => f.name.endsWith('.html'))?.content || '';
    const cssFiles = files.filter(f => f.name.endsWith('.css')).map(f => f.content).join('\n');
    
    // Simple injection of CSS into HTML
    if (htmlFile.includes('</head>')) {
      return htmlFile.replace('</head>', `<style>${cssFiles}</style></head>`);
    } else if (htmlFile.includes('<body>')) {
      return htmlFile.replace('<body>', `<style>${cssFiles}</style><body>`);
    }
    
    return `<html><head><style>${cssFiles}</style></head><body>${htmlFile}</body></html>`;
  }, [files]);

  return (
    <div className="w-80 bg-[#252526] h-full border-l border-[#1e1e1e] flex flex-col overflow-hidden">
      <div className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#858585] flex justify-between items-center border-b border-[#1e1e1e]">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4" />
          <span>Live Preview</span>
        </div>
        <button className="hover:text-white transition-colors">
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>
      <div className="flex-1 bg-white">
        <iframe
          title="preview"
          srcDoc={combinedDoc}
          className="w-full h-full border-none"
          sandbox="allow-scripts"
        />
      </div>
    </div>
  );
};
