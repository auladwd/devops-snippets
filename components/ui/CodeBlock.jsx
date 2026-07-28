'use client';
// components/ui/CodeBlock.jsx
import { useState } from 'react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import bash from 'react-syntax-highlighter/dist/esm/languages/hljs/bash';
import javascript from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript';
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python';
import json from 'react-syntax-highlighter/dist/esm/languages/hljs/json';
import yaml from 'react-syntax-highlighter/dist/esm/languages/hljs/yaml';
import xml from 'react-syntax-highlighter/dist/esm/languages/hljs/xml';
import sql from 'react-syntax-highlighter/dist/esm/languages/hljs/sql';
import go from 'react-syntax-highlighter/dist/esm/languages/hljs/go';
import {
  atomOneDark,
  atomOneLight,
} from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { FiCopy, FiCheck } from 'react-icons/fi';
import { useTheme } from '@/components/providers/ThemeProvider';
import styles from '@/styles/codeblock.module.css';

SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('shell', bash);
SyntaxHighlighter.registerLanguage('powershell', bash);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('json', json);
SyntaxHighlighter.registerLanguage('yaml', yaml);
SyntaxHighlighter.registerLanguage('xml', xml);
SyntaxHighlighter.registerLanguage('dockerfile', bash);
SyntaxHighlighter.registerLanguage('nginx', bash);
SyntaxHighlighter.registerLanguage('toml', yaml);
SyntaxHighlighter.registerLanguage('ini', yaml);
SyntaxHighlighter.registerLanguage('sql', sql);
SyntaxHighlighter.registerLanguage('go', go);
SyntaxHighlighter.registerLanguage('text', bash);
SyntaxHighlighter.registerLanguage('markdown', bash);

const LANGUAGE_LABELS = {
  bash: 'Bash',
  shell: 'Shell',
  powershell: 'PowerShell',
  yaml: 'YAML',
  json: 'JSON',
  dockerfile: 'Dockerfile',
  nginx: 'Nginx',
  javascript: 'JavaScript',
  python: 'Python',
  xml: 'XML',
  toml: 'TOML',
  ini: 'INI',
  sql: 'SQL',
  go: 'Go',
  text: 'Text',
  markdown: 'Markdown',
};

export default function CodeBlock({
  code,
  language = 'bash',
  title,
  preview = false,
}) {
  const [copied, setCopied] = useState(false);
  const { theme } = useTheme();
  const codeStyle = theme === 'dark' ? atomOneDark : atomOneLight;
  const safeLanguage = LANGUAGE_LABELS[language] ? language : 'bash';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <div className={styles.codeInfo}>
          <span className={styles.langDot} />
          <span className={styles.langLabel}>
            {LANGUAGE_LABELS[language] || language}
          </span>
          {title && <span className={styles.codeTitle}>{title}</span>}
        </div>
        <button
          className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}
          onClick={handleCopy}
          title="কপি করুন"
        >
          {copied ? (
            <>
              <FiCheck size={14} />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <FiCopy size={14} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div
        className={styles.codeBody}
        style={preview ? { maxHeight: '160px', overflow: 'hidden' } : {}}
      >
        <SyntaxHighlighter
          language={safeLanguage}
          style={codeStyle}
          customStyle={{
            margin: 0,
            padding: preview ? '10px 14px' : '16px',
            background: 'transparent',
            fontSize: preview ? '12px' : '13px',
            lineHeight: '1.65',
            fontFamily: "'JetBrains Mono', monospace",
          }}
          showLineNumbers={!preview && code.split('\n').length > 5}
          lineNumberStyle={{
            color: 'var(--text-disabled)',
            fontSize: '11px',
            minWidth: '2.5em',
          }}
          wrapLongLines={false}
        >
          {preview ? code.split('\n').slice(0, 8).join('\n') : code}
        </SyntaxHighlighter>
        {preview && code.split('\n').length > 8 && (
          <div
            style={{
              textAlign: 'center',
              padding: '4px 0 6px',
              fontSize: '11px',
              color: 'var(--text-disabled)',
              fontFamily: "'JetBrains Mono', monospace",
              borderTop: '1px solid var(--border-muted)',
              background: 'var(--bg-code)',
            }}
          >
            ··· {code.split('\n').length - 8} more lines · click to view all
          </div>
        )}
      </div>
    </div>
  );
}
