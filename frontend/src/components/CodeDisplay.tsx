// components/CodeDisplay.jsx
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeDisplayProps {
  language?: string;
  code: string;
}

const CodeDisplay: React.FC<CodeDisplayProps> = ({ language = 'python', code }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    };
  return (


    <div className="relative p-4 bg-gray-900 rounded-md shadow-md overflow-x-auto">
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 text-sm bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded float-right"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button>
      <SyntaxHighlighter language={language} style={oneDark} wrapLines showLineNumbers>
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeDisplay;
