"use client"

import { useMemo } from "react"
import CodeMirror from "@uiw/react-codemirror"
import { oneDark } from "@codemirror/theme-one-dark"
import { javascript } from "@codemirror/lang-javascript"
import { python } from "@codemirror/lang-python"
import { java } from "@codemirror/lang-java"
import { cpp } from "@codemirror/lang-cpp"
import { rust } from "@codemirror/lang-rust"
import { go } from "@codemirror/lang-go"
import { EditorView } from "@codemirror/view"
import { autocompletion } from "@codemirror/autocomplete"

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language: string
  fontSize: number
}

// Map language names to CodeMirror language extensions
const getLanguageExtension = (language: string) => {
  // Get base language (remove version suffix)
  const baseLanguage = language.replace(/\d+$/, "").replace(/^c\+\+/, "cpp")
  
  const langMap: Record<string, any> = {
    typescript: () => javascript({ jsx: false, typescript: true }),
    javascript: () => javascript({ jsx: false, typescript: false }),
    python: () => python(),
    python2: () => python(),
    python3: () => python(),
    java: () => java(),
    cpp: () => cpp(),
    cpp14: () => cpp(),
    cpp17: () => cpp(),
    cpp20: () => cpp(),
    csharp: () => cpp(), // C# uses similar syntax to C++
    rust: () => rust(),
    go: () => go(),
  }

  const langFn = langMap[baseLanguage] || langMap.cpp || langMap.javascript
  return langFn()
}

export function CodeEditor({ value, onChange, language, fontSize }: CodeEditorProps) {
  // Create extensions with memoization to avoid recreation on every render
  const extensions = useMemo(() => {
    // Create custom theme extension with dynamic font size and uniform black background
    const customTheme = EditorView.theme({
      "&": {
        fontSize: `${fontSize}px`,
        backgroundColor: "#000000",
      },
      ".cm-content": {
        fontSize: `${fontSize}px`,
        fontFamily: "'Fira Code', 'Consolas', 'Monaco', 'Courier New', monospace",
        padding: "1rem",
        backgroundColor: "#000000",
        userSelect: "text",
        WebkitUserSelect: "text",
      },
      ".cm-editor": {
        height: "100%",
        backgroundColor: "#000000",
      },
      ".cm-scroller": {
        height: "100%",
        overflow: "auto",
        backgroundColor: "#000000",
        userSelect: "text",
        WebkitUserSelect: "text",
      },
      ".cm-focused": {
        outline: "none",
      },
      ".cm-gutter": {
        backgroundColor: "#000000",
      },
      ".cm-line": {
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
        cursor: "text",
      },
      ".cm-lineContent": {
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
      },
    })

    return [
      getLanguageExtension(language),
      customTheme,
      oneDark,
      EditorView.lineWrapping,
      autocompletion({ override: [] }),
      EditorView.updateListener.of(() => {
        // onChange is handled by CodeMirror's onChange prop
      }),
    ]
  }, [language, fontSize])

  return (
    <div 
      className="w-full h-full bg-black dark:bg-black" 
      style={{ 
        height: "100%", 
        minHeight: 0, 
        overflow: "auto",
        userSelect: "text",
        WebkitUserSelect: "text",
      }}
    >
      <CodeMirror
        value={value || ""}
        onChange={onChange}
        extensions={extensions}
        theme={oneDark}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          dropCursor: false,
          allowMultipleSelections: false,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: true,
          highlightSelectionMatches: true,
          searchKeymap: true,
          defaultKeymap: true,
          history: true,
          drawSelection: true,
          highlightActiveLine: true,
        }}
        editable={true}
        style={{
          height: "100%",
          fontSize: `${fontSize}px`,
          userSelect: "text",
          WebkitUserSelect: "text",
        }}
      />
    </div>
  )
}
