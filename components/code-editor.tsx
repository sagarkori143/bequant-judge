"use client"

import { useEffect, useRef, useState } from "react"

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language: string
  fontSize: number
}

export function CodeEditor({ value, onChange, language, fontSize }: CodeEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Load Monaco Editor from CDN
    const script = document.createElement("script")
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.50.0/min/vs/loader.min.js"
    script.onload = () => {
      // @ts-ignore
      require.config({ paths: { vs: "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.50.0/min/vs" } })
      // @ts-ignore
      require(["vs/editor/editor.main"], () => {
        if (editorRef.current) {
          // @ts-ignore
          const editor = window.monaco.editor.create(editorRef.current, {
            value: value,
            language: language,
            theme: "vs-dark",
            fontSize: fontSize,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            wordWrap: "on",
            tabSize: 2,
            insertSpaces: true,
            formatOnPaste: true,
            formatOnType: true,
          })

          editor.onDidChangeModelContent(() => {
            onChange(editor.getValue())
          })

          setIsLoaded(true)
        }
      })
    }
    document.head.appendChild(script)

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
  }, [])

  useEffect(() => {
    if (isLoaded && editorRef.current) {
      // @ts-ignore
      const editor = window.monaco.editor.getEditors()[0]
      if (editor) {
        editor.updateOptions({ fontSize: fontSize })
      }
    }
  }, [fontSize, isLoaded])

  return (
    <div
      ref={editorRef}
      className="w-full h-full bg-gray-900 dark:bg-black rounded-lg border border-gray-800 dark:border-gray-700"
      style={{ minHeight: "400px" }}
    />
  )
}
