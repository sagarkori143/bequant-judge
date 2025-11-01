"use client"

import { useMemo, useEffect } from "react"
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
        cursor: "text !important",
      },
      ".cm-content": {
        fontSize: `${fontSize}px`,
        fontFamily: "'Fira Code', 'Consolas', 'Monaco', 'Courier New', monospace",
        padding: "1rem",
        backgroundColor: "#000000",
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
        MozUserSelect: "text !important",
        MsUserSelect: "text !important",
        cursor: "text !important",
      },
      ".cm-editor": {
        height: "100%",
        backgroundColor: "#000000",
        cursor: "text !important",
      },
      ".cm-scroller": {
        height: "100%",
        overflow: "auto",
        backgroundColor: "#000000",
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
        MozUserSelect: "text !important",
        MsUserSelect: "text !important",
        cursor: "text !important",
      },
      ".cm-focused": {
        outline: "none",
        cursor: "text !important",
      },
      ".cm-gutter": {
        backgroundColor: "#000000",
      },
      ".cm-line": {
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
        MozUserSelect: "text !important",
        MsUserSelect: "text !important",
        cursor: "text !important",
      },
      ".cm-lineContent": {
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
        MozUserSelect: "text !important",
        MsUserSelect: "text !important",
        cursor: "text !important",
      },
      ".cm-text": {
        userSelect: "text !important",
        WebkitUserSelect: "text !important",
        MozUserSelect: "text !important",
        MsUserSelect: "text !important",
      },
      ".cm-cursor": {
        borderLeft: "2px solid #fff",
      },
      ".cm-selectionBackground": {
        backgroundColor: "#264f78 !important",
        opacity: "1 !important",
      },
      ".cm-selectionMatch": {
        backgroundColor: "#264f78 !important",
      },
      ".cm-selection": {
        backgroundColor: "#264f78 !important",
      },
      "::selection": {
        backgroundColor: "#264f78 !important",
      },
      "*::selection": {
        backgroundColor: "#264f78 !important",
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

  // Add style tag to override global orange cursor and enable text selection
  useEffect(() => {
    const styleId = 'codemirror-cursor-override'
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style')
      style.id = styleId
      style.textContent = `
        .cm-editor,
        .cm-editor *,
        .cm-content,
        .cm-content *,
        .cm-scroller,
        .cm-scroller *,
        .cm-line,
        .cm-line *,
        .cm-lineContent,
        .cm-lineContent *,
        .cm-editor:hover,
        .cm-editor:hover *,
        .cm-content:hover,
        .cm-content:hover *,
        .cm-scroller:hover,
        .cm-scroller:hover *,
        .cm-line:hover,
        .cm-line:hover *,
        .cm-lineContent:hover,
        .cm-lineContent:hover * {
          cursor: text !important;
          -webkit-user-select: text !important;
          -moz-user-select: text !important;
          -ms-user-select: text !important;
          user-select: text !important;
        }
        .cm-editor *::selection,
        .cm-content *::selection,
        .cm-scroller *::selection,
        .cm-line *::selection,
        .cm-lineContent *::selection {
          background-color: #264f78 !important;
          color: #fff !important;
        }
        .cm-selectionBackground {
          background-color: #264f78 !important;
        }
      `
      document.head.appendChild(style)
    }
    return () => {
      // Cleanup is handled by checking if style exists
    }
  }, [])

  return (
    <>
      <div 
        className="w-full h-full bg-black dark:bg-black" 
        style={{ 
          height: "100%", 
          minHeight: 0, 
          overflow: "auto",
          userSelect: "text",
          WebkitUserSelect: "text",
          cursor: "text !important",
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
            MozUserSelect: "text",
            cursor: "text !important",
          }}
        />
      </div>
    </>
  )
}
