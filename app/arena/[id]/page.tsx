"use client"

import { use, useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import dynamic from "next/dynamic"
import { executeCodeAction, executeCodeBatchAction } from "@/app/actions/execute-code"
import { getProblem, type Problem } from "@/lib/problems"

const CodeEditor = dynamic(() => import("@/components/code-editor").then((mod) => ({ default: mod.CodeEditor })), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-900 dark:bg-black rounded-lg border border-gray-800 dark:border-gray-700 flex items-center justify-center">
      <p className="text-gray-400">Loading editor...</p>
    </div>
  ),
})

interface TestCase {
  id: number
  input: string
  expected: string
  passed?: boolean
  output?: string
  error?: string
  compileError?: string
  status?: string
  statusDescription?: string
  time?: string | null
  memory?: number | null
  isHidden?: boolean // For hidden test cases in submission
}

// Dynamic template generator - analyzes problem structure to create language-specific templates
const generateTemplate = (problem: any, language: string): string => {
  // Extract function name from problem title or description
  // Convert title like "Two Sum" to function name "twoSum"
  const functionName = problem.title
    ? problem.title
        .split(" ")
        .map((word: string, index: number) =>
          index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join("")
        .replace(/[^a-zA-Z0-9]/g, "")
    : "solve"

  // Analyze examples to infer parameter types and return type
  let params: string[] = []
  let returnType = "void"

  if (problem.examples && problem.examples.length > 0) {
    const firstExample = problem.examples[0]
    // Try to extract parameters from example input
    if (firstExample.input) {
      // Look for common patterns like "nums = [...]", "target = ..."
      const inputMatches = firstExample.input.match(/(\w+)\s*=\s*([^\s,]+)/g)
      if (inputMatches) {
        params = inputMatches.map((match: string) => {
          const [name] = match.split("=").map((s) => s.trim())
          return name
        })
      }
    }

    // Infer return type from example output
    if (firstExample.output) {
      if (firstExample.output.includes("[") && firstExample.output.includes("]")) {
        returnType = "array"
      } else if (firstExample.output.match(/^-?\d+$/)) {
        returnType = "number"
      } else if (firstExample.output === "true" || firstExample.output === "false") {
        returnType = "boolean"
      } else {
        returnType = "string"
      }
    }
  }

  // Default parameters if none found
  if (params.length === 0) {
    params = ["nums", "target"]
  }

  // Generate template based on language
  const templates: Record<string, (name: string, params: string[], returnType: string, lang?: string) => string> = {
    typescript: (name, params, ret) => {
      const paramStr = params
        .map((p, i) => {
          // Infer types from parameter names
          let type = "any"
          if (p.toLowerCase().includes("num") || p.toLowerCase().includes("target") || p.toLowerCase().includes("sum")) {
            type = "number[]"
          } else if (p.toLowerCase().includes("str")) {
            type = "string"
          }
          return `${p}: ${type}`
        })
        .join(", ")
      const retType = ret === "array" ? "number[]" : ret === "number" ? "number" : ret === "boolean" ? "boolean" : "any"
      return `function ${name}(${paramStr}): ${retType} {
    // Write your solution here
    
    ${ret === "array" ? "return []" : ret === "number" ? "return 0" : ret === "boolean" ? "return false" : "return null"};
}`
    },

    javascript: (name, params, ret) => {
      const paramStr = params.join(", ")
      return `function ${name}(${paramStr}) {
    // Write your solution here
    
    ${ret === "array" ? "return []" : ret === "number" ? "return 0" : ret === "boolean" ? "return false" : "return null"};
}`
    },

    python: (name, params, ret) => {
      const paramStr = params.join(", ")
      return `def ${name}(${paramStr}):
    # Write your solution here
    
    return ${ret === "array" ? "[]" : ret === "number" ? "0" : ret === "boolean" ? "False" : "None"}`
    },

    java: (name, params, ret) => {
      const paramStr = params
        .map((p, i) => {
          let type = "int[]"
          if (p.toLowerCase().includes("str")) {
            type = "String"
          } else if (!p.toLowerCase().includes("num")) {
            type = "int"
          }
          return `${type} ${p}`
        })
        .join(", ")
      const retType = ret === "array" ? "int[]" : ret === "number" ? "int" : ret === "boolean" ? "boolean" : "int"
      return `class Solution {
    public ${retType} ${name.charAt(0).toUpperCase() + name.slice(1)}(${paramStr}) {
        // Write your solution here
        
        return ${ret === "array" ? "new int[]{}" : ret === "number" ? "0" : ret === "boolean" ? "false" : "0"};
    }
}`
    },

    cpp: (name, params, ret, lang = "cpp20") => {
      // Determine C++ standard based on language string
      const cppStd = lang.includes("20") ? "gnu++20" : 
                     lang.includes("17") ? "gnu++17" : 
                     lang.includes("14") ? "gnu++14" : 
                     "gnu++20" // Default to C++20
      
      // Generate parameter types and function signature
      const paramTypes = params.map((p, i) => {
        let type = "vector<int>&"
        if (p.toLowerCase().includes("str")) {
          type = "string&"
        } else if (!p.toLowerCase().includes("num")) {
          type = "int"
        }
        return { name: p, type }
      })
      
      const paramStr = paramTypes.map(p => `${p.type} ${p.name}`).join(", ")
      const retType = ret === "array" ? "vector<int>" : ret === "number" ? "int" : ret === "boolean" ? "bool" : "int"
      
      // Generate optimized input parsing - read line once, parse all params from it
      // Input format: "param1 = value1, param2 = value2, ..."
      const parseInputCodeOptimized = paramTypes.length > 0 
        ? `        // Read entire input line (format: "param1 = value1, param2 = value2, ...")
        string inputLine;
        getline(cin, inputLine);
        
${paramTypes.map((p) => {
          const varName = p.name
          const paramName = p.name
          const paramNameLen = paramName.length
          
          if (p.type.startsWith("vector")) {
            return `        // Parse ${paramName} array: "${paramName} = [1,2,3]"
        vector<int> ${varName};
        size_t ${varName}Start = inputLine.find("${paramName} = [");
        if (${varName}Start != string::npos) {
            ${varName}Start += ${paramNameLen} + 3; // Skip "${paramName} = ["
            size_t ${varName}End = inputLine.find(']', ${varName}Start);
            if (${varName}End != string::npos) {
                string arrayContent = inputLine.substr(${varName}Start, ${varName}End - ${varName}Start);
                stringstream ss(arrayContent);
                int num;
                while (ss >> num) {
                    ${varName}.push_back(num);
                    if (ss.peek() == ',') ss.ignore();
                }
            }
        }`
          } else if (p.type === "string&") {
            return `        // Parse ${paramName} string: "${paramName} = \\"value\\""
        string ${varName};
        size_t ${varName}Start = inputLine.find("${paramName} = ");
        if (${varName}Start != string::npos) {
            ${varName}Start += ${paramNameLen} + 3; // Skip "${paramName} = "
            size_t ${varName}End = inputLine.find(',', ${varName}Start);
            if (${varName}End == string::npos) ${varName}End = inputLine.length();
            ${varName} = inputLine.substr(${varName}Start, ${varName}End - ${varName}Start);
            // Remove quotes if present
            if (!${varName}.empty() && ${varName}.front() == '\\"') ${varName} = ${varName}.substr(1);
            if (!${varName}.empty() && ${varName}.back() == '\\"') ${varName} = ${varName}.substr(0, ${varName}.length() - 1);
        }`
          } else {
            const defaultVal = p.type === "int" ? "0" : "false"
            return `        // Parse ${paramName}: "${paramName} = 123"
        ${p.type} ${varName} = ${defaultVal};
        size_t ${varName}Start = inputLine.find("${paramName} = ");
        if (${varName}Start != string::npos) {
            ${varName}Start += ${paramNameLen} + 3; // Skip "${paramName} = "
            size_t ${varName}End = inputLine.find(',', ${varName}Start);
            if (${varName}End == string::npos) ${varName}End = inputLine.length();
            string ${varName}Str = inputLine.substr(${varName}Start, ${varName}End - ${varName}Start);
            stringstream ss(${varName}Str);
            ss >> ${varName};
        }`
          }
        }).join("\n")}`
        : ""
      
      // Generate function call with correct parameter passing
      const functionCallParams = paramTypes.map(p => {
        if (p.type.endsWith("&")) {
          return p.name // Pass reference directly
        } else if (p.type.startsWith("vector")) {
          return p.name // Vector is already parsed
        } else {
          return p.name // Pass by value
        }
      }).join(", ")
      
      // Generate output code based on return type
      let outputCode = ""
      if (ret === "array") {
        outputCode = `        // Output result array: format [1,2,3]
        cout << "[";
        for (size_t i = 0; i < result.size(); ++i) {
            cout << result[i];
            if (i < result.size() - 1) cout << ",";
        }
        cout << "]";`
      } else if (ret === "boolean") {
        outputCode = `        // Output result
        cout << (result ? "true" : "false");`
      } else {
        outputCode = `        // Output result
        cout << result;`
      }
      
      return `#include <iostream>
#include <vector>
#include <sstream>
#include <string>
using namespace std;

class Solution {
public:
    ${retType} ${name}(${paramStr}) {
        // Write your solution here
        
        return ${ret === "array" ? "{}" : ret === "number" ? "0" : ret === "boolean" ? "false" : "0"};
    }
};

int main() {
    Solution solution;
${parseInputCodeOptimized}
    
    ${retType} result = solution.${name}(${functionCallParams});
    
${outputCode}
    cout << endl;
    
    return 0;
}`
    },

    // Handle C++ versions (cpp14, cpp17, cpp20)
    cpp14: (name, params, ret, lang) => templates.cpp(name, params, ret, "cpp14"),
    cpp17: (name, params, ret, lang) => templates.cpp(name, params, ret, "cpp17"),
    cpp20: (name, params, ret, lang) => templates.cpp(name, params, ret, "cpp20"),

    csharp: (name, params, ret) => {
      const paramStr = params
        .map((p, i) => {
          let type = "int[]"
          if (p.toLowerCase().includes("str")) {
            type = "string"
          } else if (!p.toLowerCase().includes("num")) {
            type = "int"
          }
          return `${type} ${p}`
        })
        .join(", ")
      const retType = ret === "array" ? "int[]" : ret === "number" ? "int" : ret === "boolean" ? "bool" : "int"
      const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)
      return `public class Solution {
    public ${retType} ${capitalizedName}(${paramStr}) {
        // Write your solution here
        
        return ${ret === "array" ? "new int[] {}" : ret === "number" ? "0" : ret === "boolean" ? "false" : "0"};
    }
}`
    },

    go: (name, params, ret) => {
      const paramStr = params
        .map((p, i) => {
          let type = "[]int"
          if (p.toLowerCase().includes("str")) {
            type = "string"
          } else if (!p.toLowerCase().includes("num")) {
            type = "int"
          }
          return `${p} ${type}`
        })
        .join(", ")
      const retType = ret === "array" ? "[]int" : ret === "number" ? "int" : ret === "boolean" ? "bool" : "int"
      return `func ${name}(${paramStr}) ${retType} {
    // Write your solution here
    
    return ${ret === "array" ? "[]int{}" : ret === "number" ? "0" : ret === "boolean" ? "false" : "0"}
}`
    },

    rust: (name, params, ret) => {
      const paramStr = params
        .map((p, i) => {
          let type = "Vec<i32>"
          if (p.toLowerCase().includes("str")) {
            type = "String"
          } else if (!p.toLowerCase().includes("num")) {
            type = "i32"
          }
          return `${p}: ${type}`
        })
        .join(", ")
      const retType = ret === "array" ? "Vec<i32>" : ret === "number" ? "i32" : ret === "boolean" ? "bool" : "i32"
      const rustName = name
        .replace(/([A-Z])/g, "_$1")
        .toLowerCase()
        .replace(/^_/, "")
      return `impl Solution {
    pub fn ${rustName}(${paramStr}) -> ${retType} {
        // Write your solution here
        
        ${ret === "array" ? "vec![]" : ret === "number" ? "0" : ret === "boolean" ? "false" : "0"}
    }
}`
    },
  }

  // Get base language (remove version suffix)
  const baseLanguage = language.replace(/\d+$/, "").replace(/^c\+\+/, "cpp")
  const generator = templates[baseLanguage] || templates[language] || templates.cpp || templates.typescript
  return generator(functionName, params, returnType, language)
}

const getProblemTemplate = (problemId: number, language: string, problem: Problem | null): string => {
  if (!problem) {
    return `// Problem ${problemId} - Template not available`
  }
  
  // First, check if the problem has a custom template for this language
  if (problem.templates && problem.templates[language]) {
    return problem.templates[language]
  }
  
  // Also check for base language (e.g., "cpp" for "cpp20", "cpp17", "cpp14")
  const baseLanguage = language.replace(/\d+$/, "").replace(/^c\+\+/, "cpp")
  if (problem.templates && problem.templates[baseLanguage]) {
    return problem.templates[baseLanguage]
  }
  
  // Fall back to auto-generated template
  return generateTemplate(problem, language)
}

export default function ArenaPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const problemId = Number.parseInt(resolvedParams.id)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load problem data
  useEffect(() => {
    const loadedProblem = getProblem(problemId)
    setProblem(loadedProblem)
    setIsLoading(false)
  }, [problemId])

  const [language, setLanguage] = useState("cpp20")
  const [code, setCode] = useState("")
  const [fontSize, setFontSize] = useState(14)
  const [activeTab, setActiveTab] = useState("problem")
  const [testCases, setTestCases] = useState<TestCase[]>([])
  const [leftPanelWidth, setLeftPanelWidth] = useState(50)
  const [isResizing, setIsResizing] = useState(false)

  // Format code with proper indentation - helper function that accepts a string
  const formatCodeString = useCallback((codeToFormat: string): string => {
    if (!codeToFormat) return codeToFormat
    
    const lines = codeToFormat.split('\n')
    let indentLevel = 0
    const indentSize = 4 // Use 4 spaces for indentation
    const formattedLines: string[] = []
    
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i]
      const trimmedLine = line.trim()
      
      // Skip empty lines but preserve them
      if (trimmedLine === '') {
        formattedLines.push('')
        continue
      }
      
      // Count braces/brackets on this line (excluding those in strings/comments)
      let openBraces = 0
      let closeBraces = 0
      let inString = false
      let stringChar = ''
      
      for (let j = 0; j < trimmedLine.length; j++) {
        const char = trimmedLine[j]
        const prevChar = j > 0 ? trimmedLine[j - 1] : ''
        
        // Handle string literals
        if ((char === '"' || char === "'") && prevChar !== '\\') {
          if (!inString) {
            inString = true
            stringChar = char
          } else if (char === stringChar) {
            inString = false
            stringChar = ''
          }
        }
        
        // Only count braces outside of strings
        if (!inString) {
          if (char === '{') openBraces++
          if (char === '}') closeBraces++
        }
      }
      
      // Adjust indent level based on closing braces
      indentLevel = Math.max(0, indentLevel - closeBraces)
      
      // Add proper indentation
      const indent = ' '.repeat(indentLevel * indentSize)
      formattedLines.push(indent + trimmedLine)
      
      // Increase indent after opening braces
      indentLevel += openBraces
      
      // Handle special cases: decrease indent for else, catch, etc.
      if (trimmedLine.startsWith('else') || trimmedLine.startsWith('catch') || trimmedLine.startsWith('finally')) {
        if (indentLevel > 0) indentLevel--
      }
      
      // Handle case/default in switch statements
      if (trimmedLine.startsWith('case ') || trimmedLine.startsWith('default:')) {
        if (indentLevel > 0) indentLevel--
      }
    }
    
    return formattedLines.join('\n')
  }, [])

  // Format code button handler - uses current code state
  const formatCode = () => {
    if (!code) return
    const formatted = formatCodeString(code)
    setCode(formatted)
  }

  // Update code template and test cases when problem loads
  useEffect(() => {
    if (problem) {
      const template = getProblemTemplate(problemId, language, problem)
      const formattedTemplate = formatCodeString(template)
      setCode(formattedTemplate)
      setTestCases(
        problem.testCases.map((tc) => ({
          id: tc.id,
          input: tc.input,
          expected: tc.expected,
        }))
      )
    }
  }, [problem, problemId, language])

  // Handle resizing with minimum width constraints
  useEffect(() => {
    const MIN_LEFT_PANEL_WIDTH = 35 // Minimum 35% for code editor
    const MAX_LEFT_PANEL_WIDTH = 65 // Maximum 65% for code editor (ensures right panel has at least 35%)
    
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing) {
        const container = document.querySelector(".flex-1.flex.overflow-hidden.relative")
        if (container) {
          const containerRect = container.getBoundingClientRect()
          const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100
          // Enforce minimum widths for both panels (35% each)
          setLeftPanelWidth(Math.min(Math.max(MIN_LEFT_PANEL_WIDTH, newWidth), MAX_LEFT_PANEL_WIDTH))
        }
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
  }, [isResizing])
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const executionRef = useRef(false) // Prevent multiple simultaneous executions
  const [submitted, setSubmitted] = useState(false)
  const [executionOutput, setExecutionOutput] = useState<string>("")
  const [executionError, setExecutionError] = useState<string>("")
  const [executionResult, setExecutionResult] = useState<any>(null)

  // Helper function to normalize output for comparison
  const normalizeOutput = (output: string): string => {
    if (!output) return ""
    // Remove extra whitespace and newlines for comparison
    return output.trim().replace(/\s+/g, " ")
  }

  // Helper function to check if output matches expected
  const outputMatches = (actual: string, expected: string): boolean => {
    const normalizedActual = normalizeOutput(actual)
    const normalizedExpected = normalizeOutput(expected)
    return normalizedActual === normalizedExpected
  }

  const handleRunTests = async () => {
    // Prevent multiple simultaneous executions
    if (executionRef.current || isRunning) {
      console.log("[handleRunTests] Already running, ignoring request")
      return
    }
    
    // Switch to test cases tab immediately and show loading
    setActiveTab("testcases")
    setTestCases([])
    setExecutionOutput("")
    setExecutionError("")
    setExecutionResult(null)
    
    // Only run examples from problem (2-3 test cases)
    if (!problem) {
      setExecutionError("Problem not found")
      setIsRunning(false)
      executionRef.current = false
      return
    }
    
    const exampleTestCases = problem.examples.map((example: any, index: number) => ({
      id: index + 1,
      input: example.input,
      expected: example.output,
    }))
    
    console.log("[handleRunTests] Starting tests", { exampleCount: exampleTestCases.length, language, codeLength: code.length })
    executionRef.current = true
    setIsRunning(true)

    try {
      console.log("[handleRunTests] Executing example test cases using batch API...")
      // Use batch API for faster execution - one request for all test cases
      const inputs = exampleTestCases.map((tc) => tc.input)
      const batchResult = await executeCodeBatchAction(code, language, inputs)
      
      console.log("[handleRunTests] Batch execution completed, processing results...")
      const results = batchResult.results.map((result, index) => {
        const tc = exampleTestCases[index]
        console.log(`[handleRunTests] Example ${index + 1} result:`, { 
          status: result.status, 
          output: result.output, 
          expected: tc.expected,
          error: result.error 
        })
        const actualOutput = result.output || ""
        const matches = result.status === "Accepted" && outputMatches(actualOutput, tc.expected)
        
        // Build error message - prioritize compile errors, then runtime errors
        let errorMessage = ""
        if (result.compileError) {
          errorMessage = result.compileError
        } else if (result.error) {
          errorMessage = result.error
        } else if (result.status === "Compilation Error") {
          errorMessage = "Compilation failed. Check your code syntax."
        }
        
        return {
          ...tc,
          passed: matches,
          output: actualOutput,
          error: errorMessage,
          compileError: result.compileError,
          status: result.status,
          statusDescription: result.statusDescription,
          time: result.time,
          memory: result.memory,
          isHidden: false,
        }
      })

      console.log("[handleRunTests] All example test cases completed:", results)
      setTestCases(results as any)
      const allPassed = results.every((r) => r.passed)
      const passedCount = results.filter((r) => r.passed).length
      
      const outputMessage = allPassed
        ? `✓ All tests passed! (${passedCount}/${results.length})`
        : `Tests completed: ${passedCount}/${results.length} passed`
      
      console.log("[handleRunTests] Setting output:", outputMessage)
      setExecutionOutput(outputMessage)
      
      // Show error if all failed
      if (passedCount === 0 && results.length > 0) {
        console.log("[handleRunTests] All tests failed")
        const firstError = results.find((r: any) => r.error)?.error || ""
        const hasCompilationError = results.some((r: any) => r.status === "Compilation Error")
        setExecutionError(
          hasCompilationError 
            ? `Compilation Error: ${firstError || "Check your code syntax."}`
            : `All test cases failed. ${firstError ? firstError : "Check your solution."}`
        )
      }
    } catch (error: any) {
      console.error("[handleRunTests] Error:", error)
      setExecutionError(`Error running tests: ${error.message || "Please check your code."}`)
    } finally {
      console.log("[handleRunTests] Finished")
      setIsRunning(false)
      executionRef.current = false
    }
  }

  const handleSubmit = async () => {
    // Prevent multiple simultaneous executions
    if (executionRef.current || isSubmitting) {
      console.log("[handleSubmit] Already submitting, ignoring request")
      return
    }
    
    // Switch to results tab immediately and show loading
    setActiveTab("results")
    setTestCases([])
    setExecutionOutput("")
    setExecutionError("")
    setExecutionResult(null)
    
    if (!problem) {
      setExecutionError("Problem not found")
      setIsSubmitting(false)
      executionRef.current = false
      return
    }
    
    // Get all test cases from problem
    const allTestCases = [...problem.testCases]
    
    // Mark last 4 test cases as hidden (or fewer if we have less than 4 total)
    const numHidden = Math.min(4, allTestCases.length)
    const numVisible = Math.max(0, allTestCases.length - numHidden)
    
    // Visible test cases: first N-4 (or all if less than 4)
    const visibleTestCases = allTestCases.slice(0, numVisible).map((tc: any) => ({ ...tc, isHidden: false }))
    // Hidden test cases: last 4 (or last N if less than 4)
    const hiddenTestCases = allTestCases.slice(numVisible).map((tc: any) => ({
      ...tc,
      isHidden: true,
    }))
    
    // Combine: visible test cases + hidden test cases
    const submissionTestCases = [
      ...visibleTestCases,
      ...hiddenTestCases,
    ]
    
    console.log("[handleSubmit] Starting submission", { 
      visibleTestCases: visibleTestCases.length, 
      hiddenTestCases: hiddenTestCases.length,
      totalTestCases: submissionTestCases.length,
      language, 
      codeLength: code.length 
    })
    executionRef.current = true
    setIsSubmitting(true)

    try {
      // Run all test cases for submission using batch API (MUCH FASTER!)
      console.log("[handleSubmit] Running all test cases including hidden ones using batch API...")
      const inputs = submissionTestCases.map((tc) => tc.input)
      const batchResult = await executeCodeBatchAction(code, language, inputs)
      
      console.log("[handleSubmit] Batch execution completed, processing results...")
      const results = batchResult.results.map((result, index) => {
        const tc = submissionTestCases[index]
        console.log(`[handleSubmit] Test case ${index + 1}/${submissionTestCases.length}:`, tc.input, `(Hidden: ${tc.isHidden})`)
        const actualOutput = result.output || ""
        const matches = result.status === "Accepted" && outputMatches(actualOutput, tc.expected)
        
        // Build error message - prioritize compile errors, then runtime errors
        let errorMessage = ""
        if (result.compileError) {
          errorMessage = result.compileError
        } else if (result.error) {
          errorMessage = result.error
        } else if (result.status === "Compilation Error") {
          errorMessage = "Compilation failed. Check your code syntax."
        }
        
        return {
          ...tc,
          passed: matches,
          output: actualOutput,
          error: errorMessage,
          compileError: result.compileError,
          status: result.status,
          statusDescription: result.statusDescription,
          time: result.time,
          memory: result.memory,
          isHidden: tc.isHidden || false,
        }
      })

      console.log("[handleSubmit] Test cases completed, getting single execution result...")
      // Also get a single execution result for detailed view
      const singleResult = await executeCodeAction(code, language)
      console.log("[handleSubmit] Single execution result:", singleResult)
      
      setExecutionResult(singleResult)
      setTestCases(results as any)

      const allPassed = results.every((r) => r.passed)
      const passedCount = results.filter((r) => r.passed).length
      const visibleCount = results.filter((r) => !r.isHidden).length
      const hiddenCount = results.filter((r) => r.isHidden).length
      const visiblePassed = results.filter((r) => !r.isHidden && r.passed).length
      const hiddenPassed = results.filter((r) => r.isHidden && r.passed).length

      if (allPassed && singleResult.status === "Accepted") {
        setSubmitted(true)
        const successMessage = `✓ All tests passed! (${visiblePassed}/${visibleCount} visible, ${hiddenPassed}/${hiddenCount} hidden) - Submission Successful!`
        console.log("[handleSubmit] Submission successful:", successMessage)
        setExecutionOutput(successMessage)
      } else {
        const errorMsg = singleResult.compileError || singleResult.error || singleResult.statusDescription
        const errorMessage = allPassed 
          ? `Code executed but failed verification: ${errorMsg}` 
          : `Tests failed: ${visiblePassed}/${visibleCount} visible passed, ${hiddenPassed}/${hiddenCount} hidden passed. ${errorMsg ? `Error: ${errorMsg}` : ""}`
        console.log("[handleSubmit] Submission failed:", errorMessage)
        setExecutionError(errorMessage)
      }
    } catch (error: any) {
      console.error("[handleSubmit] Error:", error)
      setExecutionError(`Error submitting code: ${error.message || "Please try again."}`)
    } finally {
      console.log("[handleSubmit] Finished")
      setIsSubmitting(false)
      executionRef.current = false
    }
  }

  const passedCount = testCases.filter((tc) => tc.passed).length

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white dark:bg-black">
        <p className="text-gray-600 dark:text-gray-400">Loading problem...</p>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 text-lg font-semibold mb-2">Problem Not Found</p>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Problem #{problemId} does not exist.</p>
          <Link href="/problems">
            <Button className="bg-orange-600 hover:bg-orange-700 text-white">Back to Problems</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-black overflow-hidden">
      {/* Header - Reduced size */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
        <Link href="/problems">
          <Button variant="ghost" className="text-black dark:text-white hover:text-orange-600 dark:hover:text-orange-400 text-sm py-1 h-auto">
            ← Back
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-base font-bold text-black dark:text-white">{problem.title}</h1>
            <p className="text-xs text-gray-600 dark:text-gray-400">Problem #{problemId}</p>
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-lg border ${
              problem.difficulty === "Easy"
                ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400"
                : problem.difficulty === "Medium"
                  ? "bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400"
                  : "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
            }`}
          >
            {problem.difficulty}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative min-h-0" style={{ maxHeight: "calc(100vh - 60px)" }}>
        {/* Left Panel - Code Editor */}
        <div
          className="flex flex-col border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-black min-h-0 transition-all"
          style={{ width: `${leftPanelWidth}%`, minWidth: "35%", maxWidth: "65%" }}
        >
          {/* Editor Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 shrink-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 min-w-0">
              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => {
                    const newLanguage = e.target.value
                    setLanguage(newLanguage)
                    // Update code with template for new language and format it
                    if (problem) {
                      const template = getProblemTemplate(problemId, newLanguage, problem)
                      const formattedTemplate = formatCodeString(template)
                      setCode(formattedTemplate)
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-black dark:text-white text-sm font-medium hover:border-orange-500 dark:hover:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-400 transition-colors"
                >
                  <optgroup label="C++" className="bg-white dark:bg-gray-900 text-black dark:text-white">
                    <option value="cpp20" className="bg-white dark:bg-gray-900">C++20 (GCC 12)</option>
                    <option value="cpp17" className="bg-white dark:bg-gray-900">C++17 (GCC 9)</option>
                    <option value="cpp14" className="bg-white dark:bg-gray-900">C++14 (GCC 9)</option>
                  </optgroup>
                  <optgroup label="JavaScript" className="bg-white dark:bg-gray-900 text-black dark:text-white">
                    <option value="javascript" className="bg-white dark:bg-gray-900">JavaScript (Node.js 12.14.0)</option>
                    <option value="typescript" className="bg-white dark:bg-gray-900">TypeScript (3.7.4)</option>
                  </optgroup>
                  <optgroup label="Python" className="bg-white dark:bg-gray-900 text-black dark:text-white">
                    <option value="python" className="bg-white dark:bg-gray-900">Python 3 (3.8.1)</option>
                    <option value="python2" className="bg-white dark:bg-gray-900">Python 2 (2.7.17)</option>
                  </optgroup>
                  <optgroup label="Other Languages" className="bg-white dark:bg-gray-900 text-black dark:text-white">
                    <option value="java" className="bg-white dark:bg-gray-900">Java (OpenJDK 13.0.1)</option>
                    <option value="csharp" className="bg-white dark:bg-gray-900">C# (Mono 6.6.0.161)</option>
                    <option value="go" className="bg-white dark:bg-gray-900">Go (1.13.5)</option>
                    <option value="rust" className="bg-white dark:bg-gray-900">Rust (1.40.0)</option>
                  </optgroup>
                </select>
              </div>

              {/* Font Size Control */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900">
                  <button
                    onClick={() => setFontSize(Math.max(10, fontSize - 1))}
                    className="px-2 py-1 text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded-l-lg"
                    disabled={fontSize <= 10}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </button>
                  <span className="text-sm text-black dark:text-white px-2 min-w-12 text-center">{fontSize}px</span>
                  <button
                    onClick={() => setFontSize(Math.min(24, fontSize + 1))}
                    className="px-2 py-1 text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded-r-lg"
                    disabled={fontSize >= 24}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </button>
                </div>
              </div>

              {/* Format Code Button */}
              <button
                onClick={formatCode}
                className="p-2 text-sm font-semibold text-black dark:text-white bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700 rounded-lg transition-colors flex items-center justify-center"
                title="Format code with proper indentation"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6"></polyline>
                  <polyline points="8 6 2 12 8 18"></polyline>
                </svg>
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 shrink-0">
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!isRunning && !executionRef.current) {
                    handleRunTests()
                  }
                }}
                disabled={isRunning || isSubmitting || executionRef.current}
                className="p-2 bg-gray-800 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                title={isRunning ? "Running..." : "Run Tests"}
              >
                {isRunning ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                )}
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (!isSubmitting && !executionRef.current) {
                    handleSubmit()
                  }
                }}
                disabled={isSubmitting || submitted || isRunning || executionRef.current}
                className="p-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                title={isSubmitting ? "Submitting..." : submitted ? "Submitted ✓" : "Submit"}
              >
                {isSubmitting ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
                  </svg>
                ) : submitted ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Code Editor */}
          <div className="flex-1 overflow-hidden min-h-0" style={{ cursor: "text" }}>
            <CodeEditor value={code} onChange={setCode} language={language} fontSize={fontSize} />
          </div>
        </div>

        {/* Resizer */}
        <div
          className={`absolute top-0 bottom-0 w-1 bg-gray-300 dark:bg-gray-700 hover:bg-orange-500 dark:hover:bg-orange-500 cursor-col-resize transition-colors ${
            isResizing ? "bg-orange-500 dark:bg-orange-500" : ""
          }`}
          style={{ left: `${leftPanelWidth}%`, transform: "translateX(-50%)" }}
          onMouseDown={(e) => {
            setIsResizing(true)
            e.preventDefault()
          }}
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-12 bg-gray-200 dark:bg-gray-800 rounded border border-gray-300 dark:border-gray-700 flex items-center justify-center hover:bg-orange-100 dark:hover:bg-orange-900 transition-colors">
            <div className="flex flex-col gap-0.5">
              <div className="w-1 h-1 bg-gray-400 dark:bg-gray-600 rounded-full"></div>
              <div className="w-1 h-1 bg-gray-400 dark:bg-gray-600 rounded-full"></div>
              <div className="w-1 h-1 bg-gray-400 dark:bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Right Panel - Problem/Test Cases/Results */}
        <div
          className="flex flex-col bg-white dark:bg-gray-900 min-h-0 transition-all"
          style={{ width: `${100 - leftPanelWidth}%`, minWidth: "35%", maxWidth: "65%" }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full min-h-0">
            <TabsList className="flex border-b border-gray-200 dark:border-gray-800 bg-transparent rounded-none h-auto">
              <TabsTrigger
                value="problem"
                className="rounded-none border-b-2 border-transparent px-6 py-3 text-sm font-semibold data-[state=active]:border-orange-600 data-[state=active]:text-orange-600 dark:data-[state=active]:text-orange-400 dark:data-[state=active]:border-orange-400"
              >
                Problem
              </TabsTrigger>
              <TabsTrigger
                value="testcases"
                className="rounded-none border-b-2 border-transparent px-6 py-3 text-sm font-semibold data-[state=active]:border-orange-600 data-[state=active]:text-orange-600 dark:data-[state=active]:text-orange-400 dark:data-[state=active]:border-orange-400"
              >
                Test Cases
              </TabsTrigger>
              {(submitted || isSubmitting) && (
                <TabsTrigger
                  value="results"
                  className="rounded-none border-b-2 border-transparent px-6 py-3 text-sm font-semibold data-[state=active]:border-orange-600 data-[state=active]:text-orange-600 dark:data-[state=active]:text-orange-400 dark:data-[state=active]:border-orange-400"
                >
                  {submitted && executionResult && executionResult.status === "Accepted" ? "Accepted" : 
                   (executionResult && executionResult.status !== "Accepted") || (submitted && !executionResult) ? "Wrong Answer" : 
                   "Results"}
                </TabsTrigger>
              )}
            </TabsList>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto min-h-0">
            <TabsContent value="problem" className="h-full m-0 p-6 space-y-6 overflow-y-auto">
                {/* Description */}
                <div>
                  <h2 className="text-lg font-bold text-black dark:text-white mb-3">Description</h2>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{problem.description}</p>
                </div>

                {/* Examples */}
                <div>
                  <h3 className="text-base font-semibold text-black dark:text-white mb-3">Examples</h3>
                  <div className="space-y-3">
                    {problem.examples.map((example: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                      >
                        <p className="text-sm text-black dark:text-white mb-2">
                          <span className="font-semibold">Input:</span> {example.input}
                        </p>
                        <p className="text-sm text-orange-600 dark:text-orange-400 mb-2">
                          <span className="font-semibold">Output:</span> {example.output}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{example.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Constraints */}
                <div>
                  <h3 className="text-base font-semibold text-black dark:text-white mb-3">Constraints</h3>
                  <ul className="space-y-2">
                    {problem.constraints.map((constraint: string, idx: number) => (
                      <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                        <span className="text-orange-600 dark:text-orange-400 mt-1">•</span>
                        {constraint}
                      </li>
                    ))}
                  </ul>
                </div>
            </TabsContent>

            <TabsContent value="testcases" className="h-full m-0 p-6 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-black dark:text-white">Test Cases</h2>
                  {testCases.some((tc) => tc.passed !== undefined) && (
                    <span className="text-sm font-semibold">
                      <span
                        className={
                          passedCount === testCases.length
                            ? "text-green-600 dark:text-green-400"
                            : "text-orange-600 dark:text-orange-400"
                        }
                      >
                        {passedCount}/{testCases.length} Passed
                      </span>
                    </span>
                  )}
                </div>

                {/* Empty State - Show before any test cases are run */}
                {testCases.length === 0 && !isRunning && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <p className="text-gray-600 dark:text-gray-400">
                        Click "Run Tests" to see test case results
                      </p>
                    </div>
                  </div>
                )}

                {/* Loading State */}
                {isRunning && testCases.length === 0 && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 dark:border-orange-400 mb-4"></div>
                      <p className="text-gray-600 dark:text-gray-400">Running test cases...</p>
                    </div>
                  </div>
                )}

                {/* Only show test cases after they've been executed - limit to 2-3 visible test cases */}
                {testCases.length > 0 && (
                  <div className="space-y-3">
                    {testCases.filter(tc => !tc.isHidden).slice(0, 3).map((testCase) => (
                    <div
                      key={testCase.id}
                      className={`border rounded-lg p-4 transition-all ${
                        testCase.passed === undefined
                          ? "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                          : testCase.passed
                            ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                            : "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-sm font-semibold text-black dark:text-white">
                          {testCase.isHidden ? "Hidden Test Case" : `Test Case ${testCase.id}`}
                        </span>
                        {testCase.passed !== undefined && (
                          <span
                            className={`text-xs font-bold ${
                              testCase.passed
                                ? "text-green-600 dark:text-green-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {testCase.passed ? "✓ PASSED" : "✗ FAILED"}
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 mt-2">
                        {!testCase.isHidden && (
                          <p className="text-xs text-gray-700 dark:text-gray-300">
                            <span className="text-black dark:text-white font-semibold">Input:</span> {testCase.input}
                          </p>
                        )}
                        
                        {/* Expected vs Actual Output Comparison - Only show for non-hidden test cases */}
                        {testCase.passed !== undefined && !testCase.isHidden && (
                          <div className="grid grid-cols-2 gap-2 mt-3">
                            <div className={`p-2 rounded border ${
                              testCase.passed 
                                ? "bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700" 
                                : "bg-red-100 dark:bg-red-900 border-red-300 dark:border-red-700"
                            }`}>
                              <p className="text-xs font-semibold text-black dark:text-white mb-1">
                                ✓ Expected:
                              </p>
                              <p className="text-xs text-gray-800 dark:text-gray-200 font-mono break-all">
                                {testCase.expected || "N/A"}
                              </p>
                            </div>
                            
                            <div className={`p-2 rounded border ${
                              testCase.passed 
                                ? "bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700" 
                                : "bg-yellow-100 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700"
                            }`}>
                              <p className={`text-xs font-semibold mb-1 ${
                                testCase.passed 
                                  ? "text-green-700 dark:text-green-300" 
                                  : "text-yellow-700 dark:text-yellow-300"
                              }`}>
                                {testCase.passed ? "✓ Got:" : "✗ Got:"}
                              </p>
                              <p className="text-xs text-gray-800 dark:text-gray-200 font-mono break-all">
                                {testCase.output || "No output"}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {/* For hidden test cases, only show pass/fail status */}
                        {testCase.passed !== undefined && testCase.isHidden && (
                          <div className="mt-3">
                            <p className="text-xs text-gray-600 dark:text-gray-400 italic">
                              Hidden test case - input and output are not displayed
                            </p>
                          </div>
                        )}
                        
                        {/* Status and Performance Metrics - Only show for passed test cases or if it's a compilation error */}
                        {testCase.statusDescription && testCase.passed && (
                          <div className="flex items-center gap-3 mt-2 text-xs">
                            {testCase.time && (
                              <span className="text-gray-600 dark:text-gray-400">
                                Time: {testCase.time}s
                              </span>
                            )}
                            {testCase.memory && (
                              <span className="text-gray-600 dark:text-gray-400">
                                Memory: {Math.round(testCase.memory / 1024)} MB
                              </span>
                            )}
                          </div>
                        )}
                        
                        {/* Compilation Error Display - Only show compilation errors */}
                        {(testCase.status === "Compilation Error" || testCase.compileError) && (
                          <div className="mt-2 p-2 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded">
                            <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1">
                              Compilation Error:
                            </p>
                            <pre className="text-xs text-red-700 dark:text-red-300 whitespace-pre-wrap break-all">
                              {testCase.compileError || testCase.error || "Compilation failed. Please check your code syntax."}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  </div>
                )}
            </TabsContent>

            <TabsContent value="results" className="h-full m-0 p-6 overflow-y-auto min-h-0">
                <h2 className="text-lg font-bold text-black dark:text-white mb-4">
                  {submitted && executionResult && executionResult.status === "Accepted" ? "Accepted" : 
                   (executionResult && executionResult.status !== "Accepted") || (submitted && !executionResult) ? "Wrong Answer" : 
                   "Execution Results"}
                </h2>

                {/* Loading State */}
                {isSubmitting && testCases.length === 0 && !executionOutput && !executionError && (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 dark:border-orange-400 mb-4"></div>
                      <p className="text-gray-600 dark:text-gray-400">Running all test cases and checking submission...</p>
                    </div>
                  </div>
                )}

                {/* Main Result Status */}
                {(executionOutput || executionError) && (
                  <div
                    className={`p-4 rounded-lg border mb-4 ${
                      executionError
                        ? "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
                        : "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                    }`}
                  >
                    <p
                      className={`font-semibold ${
                        executionError ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"
                      }`}
                    >
                      {executionError || executionOutput}
                    </p>
                  </div>
                )}

                {/* Test Case Results Summary - Shows for both Run and Submit */}
                {testCases.some((tc) => tc.passed !== undefined) && (submitted || executionResult) && (
                  <div className="mb-6">
                    <h3 className="text-base font-semibold text-black dark:text-white mb-3">
                      Test Case Results Summary
                    </h3>
                    <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        <span className="font-semibold">Summary:</span> {passedCount} out of {testCases.length} test cases passed
                      </p>
                    </div>
                    <div className="space-y-3">
                      {/* Show only 2-3 visible test cases in Results */}
                      {testCases.filter(tc => !tc.isHidden).slice(0, 3).map((testCase) => (
                        <div
                          key={testCase.id}
                          className={`border rounded-lg p-4 ${
                            testCase.passed
                              ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                              : "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-black dark:text-white">
                              {testCase.isHidden ? "Hidden Test Case" : `Test Case ${testCase.id}`}
                            </span>
                            <span
                              className={`text-xs font-bold ${
                                testCase.passed
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-red-600 dark:text-red-400"
                              }`}
                            >
                              {testCase.passed ? "✓ PASSED" : "✗ FAILED"}
                            </span>
                          </div>
                        </div>
                      ))}
                      
                      {/* Show summary of hidden test cases */}
                      {testCases.filter(tc => tc.isHidden).length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <h4 className="text-sm font-semibold text-black dark:text-white mb-3">
                            Hidden Test Cases
                          </h4>
                          <div className="space-y-2">
                            {testCases.filter(tc => tc.isHidden).map((testCase) => (
                              <div
                                key={testCase.id}
                                className={`flex items-center justify-between p-3 rounded border ${
                                  testCase.passed
                                    ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                                    : "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
                                }`}
                              >
                                <span className="text-sm font-semibold text-black dark:text-white">
                                  Hidden Test Case {testCase.id}
                                </span>
                                <span
                                  className={`text-xs font-bold ${
                                    testCase.passed
                                      ? "text-green-600 dark:text-green-400"
                                      : "text-red-600 dark:text-red-400"
                                  }`}
                                >
                                  {testCase.passed ? "✓ PASSED" : "✗ FAILED"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Detailed Execution Information */}
                {executionResult && (
                  <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="text-base font-semibold text-black dark:text-white mb-3">Execution Details</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600 dark:text-gray-400 font-medium">Status:</span>
                        <span
                          className={`ml-2 font-semibold ${
                            executionResult.statusId === 3
                              ? "text-green-600 dark:text-green-400"
                              : executionResult.statusId === 6
                                ? "text-red-600 dark:text-red-400"
                                : executionResult.statusId === 5
                                  ? "text-orange-600 dark:text-orange-400"
                                  : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {executionResult.statusDescription}
                        </span>
                      </div>
                      {executionResult.time && (
                        <div>
                          <span className="text-gray-600 dark:text-gray-400 font-medium">Time:</span>
                          <span className="ml-2 text-black dark:text-white">{executionResult.time}s</span>
                        </div>
                      )}
                      {executionResult.memory && (
                        <div>
                          <span className="text-gray-600 dark:text-gray-400 font-medium">Memory:</span>
                          <span className="ml-2 text-black dark:text-white">
                            {Math.round(executionResult.memory / 1024)} MB
                          </span>
                        </div>
                      )}
                      {executionResult.token && (
                        <div className="col-span-2">
                          <span className="text-gray-600 dark:text-gray-400 font-medium">Token:</span>
                          <span className="ml-2 text-xs text-gray-500 dark:text-gray-400 font-mono break-all">
                            {executionResult.token}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Output Display */}
                    {executionResult.output && (
                      <div className="mt-4">
                        <span className="text-sm font-semibold text-black dark:text-white mb-2 block">Output:</span>
                        <pre className="bg-gray-900 dark:bg-black text-green-400 p-3 rounded border border-gray-700 text-xs overflow-x-auto">
                          {executionResult.output}
                        </pre>
                      </div>
                    )}

                    {/* Compilation Error Display */}
                    {executionResult.compileError && (
                      <div className="mt-4">
                        <span className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2 block">
                          Compilation Error:
                        </span>
                        <pre className="bg-red-950 dark:bg-red-900 text-red-200 p-3 rounded border border-red-800 text-xs overflow-x-auto">
                          {executionResult.compileError}
                        </pre>
                      </div>
                    )}

                    {/* Runtime Error Display */}
                    {executionResult.error && !executionResult.compileError && (
                      <div className="mt-4">
                        <span className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2 block">
                          Runtime Error:
                        </span>
                        <pre className="bg-red-950 dark:bg-red-900 text-red-200 p-3 rounded border border-red-800 text-xs overflow-x-auto">
                          {executionResult.error}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {submitted && (
                  <div className="mb-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                    <p className="text-green-600 dark:text-green-400 font-semibold">
                      ✓ Problem Submitted Successfully! Great job!
                    </p>
                  </div>
                )}
            </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  )
}