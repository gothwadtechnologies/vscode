export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'directory';
  language?: string;
  content?: string;
  parentId?: string;
  isOpen?: boolean;
  sha?: string; // For GitHub file tracking
}

export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
  };
  description: string;
  html_url: string;
}

export const INITIAL_FILES: FileNode[] = [
  {
    id: '1',
    name: 'src',
    type: 'directory',
    isOpen: true,
  },
  {
    id: '2',
    name: 'index.html',
    type: 'file',
    language: 'html',
    content: '<!DOCTYPE html>\n<html>\n<head>\n  <title>Hello World</title>\n</head>\n<body>\n  <h1>Hello from CloudCode!</h1>\n</body>\n</html>',
    parentId: '1',
  },
  {
    id: '3',
    name: 'styles.css',
    type: 'file',
    language: 'css',
    content: 'body {\n  background-color: #1e1e1e;\n  color: white;\n  font-family: sans-serif;\n}',
    parentId: '1',
  },
  {
    id: '4',
    name: 'Main.java',
    type: 'file',
    language: 'java',
    content: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, CloudCode!");\n    }\n}',
    parentId: '1',
  },
];
