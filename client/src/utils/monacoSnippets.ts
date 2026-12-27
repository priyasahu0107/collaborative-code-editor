import type * as Monaco from 'monaco-editor';

export const EDITOR_LANGUAGES = [
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'json', label: 'JSON' },
] as const;

const EXTENSION_MAP: Record<string, string> = {
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'css',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  java: 'java',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  c: 'cpp',
  h: 'cpp',
  hpp: 'cpp',
  go: 'go',
  rs: 'rust',
  json: 'json',
};

export function inferLanguageFromFilename(fileName: string, fallback = 'javascript'): string {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext && EXTENSION_MAP[ext]) {
    return EXTENSION_MAP[ext];
  }
  return fallback;
}

interface SnippetDef {
  label: string;
  insertText: string;
  documentation: string;
  detail?: string;
  filterText?: string;
  sortText?: string;
  kind?: 'Snippet' | 'Keyword' | 'Function';
}

const LANGUAGE_SNIPPETS: Record<string, SnippetDef[]> = {
  html: [
    {
      label: '!',
      filterText: '!',
      sortText: '0000',
      detail: 'HTML5 Boilerplate (Emmet)',
      documentation: 'Insert full HTML5 document boilerplate',
      insertText: [
        '<!DOCTYPE html>',
        '<html lang="en">',
        '<head>',
        '\t<meta charset="UTF-8" />',
        '\t<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        '\t<title>${1:Document}</title>',
        '</head>',
        '<body>',
        '\t$0',
        '</body>',
        '</html>',
      ].join('\n'),
    },
    {
      label: 'link:css',
      detail: 'Stylesheet link',
      documentation: 'Link an external CSS file',
      insertText: '<link rel="stylesheet" href="${1:style.css}" />',
    },
    {
      label: 'script:src',
      detail: 'External script',
      documentation: 'Include an external JavaScript file',
      insertText: '<script src="${1:app.js}" defer></script>',
    },
    {
      label: 'div',
      documentation: '<div> container',
      insertText: '<div class="${1:container}">\n\t$0\n</div>',
    },
    {
      label: 'section',
      documentation: '<section> element',
      insertText: '<section id="${1:section}">\n\t$0\n</section>',
    },
    {
      label: 'form',
      documentation: '<form> element',
      insertText: '<form action="${1:#}" method="${2:post}">\n\t$0\n</form>',
    },
    {
      label: 'input',
      documentation: '<input> field',
      insertText: '<input type="${1:text}" name="${2:name}" placeholder="${3:Enter value}" />',
    },
    {
      label: 'button',
      documentation: '<button> element',
      insertText: '<button type="${1:button}">${2:Click me}</button>',
    },
    {
      label: 'a',
      documentation: '<a> anchor link',
      insertText: '<a href="${1:#}">${2:Link}</a>',
    },
    {
      label: 'img',
      documentation: '<img> element',
      insertText: '<img src="${1:image.png}" alt="${2:Description}" />',
    },
    {
      label: 'ul',
      documentation: 'Unordered list',
      insertText: '<ul>\n\t<li>${1:Item}</li>\n</ul>',
    },
  ],
  css: [
    {
      label: 'reset',
      detail: 'CSS Box-Sizing Reset',
      documentation: 'Modern CSS reset rule',
      insertText: [
        '*, *::before, *::after {',
        '\tbox-sizing: border-box;',
        '\tmargin: 0;',
        '\tpadding: 0;',
        '}',
      ].join('\n'),
    },
    {
      label: 'flex-center',
      detail: 'Flexbox Center',
      documentation: 'Center children with Flexbox',
      insertText: [
        'display: flex;',
        'align-items: center;',
        'justify-content: center;',
      ].join('\n'),
    },
    {
      label: 'grid',
      detail: 'CSS Grid Layout',
      documentation: 'Responsive CSS Grid template',
      insertText: [
        'display: grid;',
        'grid-template-columns: repeat(${1:3}, minmax(0, 1fr));',
        'gap: ${2:1rem};',
      ].join('\n'),
    },
    {
      label: 'media',
      detail: 'Media Query',
      documentation: 'Responsive @media breakpoint',
      insertText: '@media (max-width: ${1:768px}) {\n\t$0\n}',
    },
    {
      label: 'keyframes',
      detail: 'CSS Keyframes',
      documentation: 'Define @keyframes animation',
      insertText: '@keyframes ${1:fadeIn} {\n\tfrom { opacity: 0; }\n\tto { opacity: 1; }\n}',
    },
  ],
  javascript: [
    {
      label: 'clg',
      detail: 'console.log',
      documentation: 'Log output to console',
      insertText: 'console.log(${1:value});',
    },
    {
      label: 'fn',
      detail: 'Function declaration',
      documentation: 'Create a named function',
      insertText: 'function ${1:name}(${2:params}) {\n\t$0\n}',
    },
    {
      label: 'afn',
      detail: 'Arrow function',
      documentation: 'Create an arrow function',
      insertText: 'const ${1:name} = (${2:params}) => {\n\t$0\n};',
    },
    {
      label: 'asyncfn',
      detail: 'Async function',
      documentation: 'Create an async function with try/catch',
      insertText: [
        'async function ${1:fetchData}(${2:}) {',
        '\ttry {',
        '\t\t$0',
        '\t} catch (error) {',
        '\t\tconsole.error(error);',
        '\t}',
        '}',
      ].join('\n'),
    },
    {
      label: 'forof',
      detail: 'for...of loop',
      documentation: 'Iterate over an iterable',
      insertText: 'for (const ${1:item} of ${2:items}) {\n\t$0\n}',
    },
  ],
  typescript: [
    {
      label: 'clg',
      detail: 'console.log',
      documentation: 'Log output to console',
      insertText: 'console.log(${1:value});',
    },
    {
      label: 'interface',
      detail: 'TypeScript Interface',
      documentation: 'Define a TypeScript interface',
      insertText: 'interface ${1:Props} {\n\t${2:id}: ${3:string};\n}',
    },
    {
      label: 'fn',
      detail: 'Typed function',
      documentation: 'Create a typed function',
      insertText: 'function ${1:name}(${2:param}: ${3:string}): ${4:void} {\n\t$0\n}',
    },
    {
      label: 'afn',
      detail: 'Typed arrow function',
      documentation: 'Create a typed arrow function',
      insertText: 'const ${1:name} = (${2:param}: ${3:string}): ${4:void} => {\n\t$0\n};',
    },
  ],
  python: [
    {
      label: 'main',
      detail: 'Python entry point',
      documentation: 'if __name__ == "__main__": block',
      insertText: 'def main():\n\t${1:pass}\n\nif __name__ == "__main__":\n\tmain()',
    },
    {
      label: 'def',
      detail: 'Function definition',
      documentation: 'Define a Python function',
      insertText: 'def ${1:func_name}(${2:args}):\n\t${3:pass}',
    },
    {
      label: 'class',
      detail: 'Class definition',
      documentation: 'Define a Python class with __init__',
      insertText: 'class ${1:ClassName}:\n\tdef __init__(self, ${2:value}):\n\t\tself.${2:value} = ${2:value}',
    },
    {
      label: 'for',
      detail: 'for loop',
      documentation: 'Python for loop',
      insertText: 'for ${1:item} in ${2:items}:\n\t$0',
    },
    {
      label: 'try',
      detail: 'try/except block',
      documentation: 'Exception handling block',
      insertText: 'try:\n\t${1:pass}\nexcept Exception as e:\n\tprint(f"Error: {e}")',
    },
    {
      label: 'print',
      kind: 'Function',
      documentation: 'Print to stdout',
      insertText: 'print(${1:value})',
    },
  ],
  java: [
    {
      label: 'main',
      detail: 'Java Main Class',
      documentation: 'Full Java Main class boilerplate',
      insertText: [
        'public class ${1:Main} {',
        '\tpublic static void main(String[] args) {',
        '\t\t$0',
        '\t}',
        '}',
      ].join('\n'),
    },
    {
      label: 'sout',
      detail: 'System.out.println',
      documentation: 'Print line to standard output',
      insertText: 'System.out.println(${1:value});',
    },
    {
      label: 'for',
      documentation: 'Java for loop',
      insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}',
    },
  ],
  cpp: [
    {
      label: '!',
      filterText: '!',
      sortText: '0000',
      detail: 'C++ Boilerplate',
      documentation: 'Insert standard C++ main() boilerplate',
      insertText: [
        '#include <iostream>',
        'using namespace std;',
        '',
        'int main() {',
        '\t$0',
        '\treturn 0;',
        '}',
      ].join('\n'),
    },
    {
      label: 'main',
      detail: 'C++ main() template',
      documentation: 'Insert C++ main() boilerplate',
      insertText: [
        '#include <iostream>',
        'using namespace std;',
        '',
        'int main() {',
        '\t$0',
        '\treturn 0;',
        '}',
      ].join('\n'),
    },
    {
      label: 'cout',
      documentation: 'Print to standard output',
      insertText: 'cout << ${1:value} << endl;',
    },
    {
      label: 'for',
      documentation: 'C++ for loop',
      insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}',
    },
  ],
  go: [
    {
      label: 'main',
      detail: 'Go main package',
      documentation: 'Insert Go package main boilerplate',
      insertText: [
        'package main',
        '',
        'import "fmt"',
        '',
        'func main() {',
        '\t$0',
        '}',
      ].join('\n'),
    },
    {
      label: 'fmt',
      documentation: 'fmt.Println',
      insertText: 'fmt.Println(${1:value})',
    },
    {
      label: 'iferr',
      documentation: 'if err != nil check',
      insertText: 'if err != nil {\n\treturn ${1:err}\n}',
    },
  ],
  rust: [
    {
      label: 'main',
      detail: 'Rust main()',
      documentation: 'Insert Rust main() boilerplate',
      insertText: 'fn main() {\n\t$0\n}',
    },
    {
      label: 'println',
      documentation: 'println! macro',
      insertText: 'println!("${1:{}}", ${2:value});',
    },
    {
      label: 'fn',
      documentation: 'Rust function',
      insertText: 'fn ${1:name}(${2:}) -> ${3:()} {\n\t$0\n}',
    },
  ],
};

const registeredMonacoInstances = new WeakSet<typeof Monaco>();

export function registerLanguageSnippets(monaco: typeof Monaco): void {
  if (registeredMonacoInstances.has(monaco)) {
    return;
  }
  registeredMonacoInstances.add(monaco);

  for (const [langId, snippets] of Object.entries(LANGUAGE_SNIPPETS)) {
    monaco.languages.registerCompletionItemProvider(langId, {
      triggerCharacters: ['!', ':', '.'],
      provideCompletionItems(model, position) {
        const lineText = model.getLineContent(position.lineNumber);
        const charBefore = position.column > 1 ? lineText[position.column - 2] : '';
        const word = model.getWordUntilPosition(position);

        // If user just typed '!', replace the '!' character with the snippet
        const isBangTrigger = charBefore === '!';
        const range: Monaco.IRange = isBangTrigger
          ? {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: position.column - 1,
              endColumn: position.column,
            }
          : {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: word.startColumn,
              endColumn: word.endColumn,
            };

        const suggestions: Monaco.languages.CompletionItem[] = snippets.map((s) => ({
          label: s.label,
          kind:
            s.kind === 'Function'
              ? monaco.languages.CompletionItemKind.Function
              : s.kind === 'Keyword'
                ? monaco.languages.CompletionItemKind.Keyword
                : monaco.languages.CompletionItemKind.Snippet,
          insertText: s.insertText,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: s.documentation,
          detail: s.detail,
          filterText: s.filterText ?? s.label,
          sortText: s.sortText,
          range,
        }));

        return { suggestions };
      },
    });
  }
}
