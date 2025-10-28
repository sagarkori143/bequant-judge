"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import dynamic from "next/dynamic"
import { executeCodeAction } from "@/app/actions/execute-code"

const CodeEditor = dynamic(() => import("@/components/code-editor").then((mod) => ({ default: mod.CodeEditor })), {
  ssr: false,
  loading: () => (
    <div className="w-full h-96 bg-gray-900 dark:bg-black rounded-lg border border-gray-800 dark:border-gray-700 flex items-center justify-center">
      <p className="text-gray-400">Loading editor...</p>
    </div>
  ),
})

interface TestCase {
  id: number
  input: string
  expected: string
  passed?: boolean
}

const PROBLEM_DATA: Record<number, any> = {
  1: {
    title: "Two Sum",
    difficulty: "Easy",
    description:
      "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
        explanation: "Because nums[1] + nums[2] == 6, we return [1, 2].",
      },
    ],
    constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9"],
    boilerplate: `function twoSum(nums: number[], target: number): number[] {
    // Write your solution here
    return [];
}`,
  },
}

export default function ArenaPage({ params }: { params: { id: string } }) {
  const problemId = Number.parseInt(params.id)
  const problem = PROBLEM_DATA[problemId] || PROBLEM_DATA[1]

  const [code, setCode] = useState(problem.boilerplate)
  const [language, setLanguage] = useState("typescript")
  const [fontSize, setFontSize] = useState(14)
  const [testCases, setTestCases] = useState<TestCase[]>([
    { id: 1, input: "nums = [2,7,11,15], target = 9", expected: "[0,1]" },
    { id: 2, input: "nums = [3,2,4], target = 6", expected: "[1,2]" },
  ])
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [executionOutput, setExecutionOutput] = useState<string>("")
  const [executionError, setExecutionError] = useState<string>("")

  const handleRunTests = async () => {
    setIsRunning(true)
    setExecutionOutput("")
    setExecutionError("")

    try {
      const results = await Promise.all(
        testCases.map(async (tc) => {
          const result = await executeCodeAction(code, language, tc.input)
          return {
            ...tc,
            passed: result.status === "Accepted" && result.output === tc.expected,
            output: result.output,
            error: result.error,
          }
        }),
      )

      setTestCases(results as any)
      setExecutionOutput("Tests executed successfully!")
    } catch (error) {
      setExecutionError("Error running tests. Please check your code.")
    } finally {
      setIsRunning(false)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setExecutionOutput("")
    setExecutionError("")

    try {
      const result = await executeCodeAction(code, language)

      if (result.status === "Accepted") {
        setSubmitted(true)
        setExecutionOutput("Code executed successfully!")
      } else {
        setExecutionError(`Execution failed: ${result.error || result.status}`)
      }
    } catch (error) {
      setExecutionError("Error submitting code. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const passedCount = testCases.filter((tc) => tc.passed).length

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/problems">
            <Button
              variant="ghost"
              className="text-black dark:text-white hover:text-orange-600 dark:hover:text-orange-400"
            >
              ← Back to Problems
            </Button>
          </Link>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-black dark:text-white">{problem.title}</h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm">Problem #{problemId}</p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Problem Description */}
          <div className="space-y-6">
            {/* Problem Card */}
            <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`text-sm font-semibold px-3 py-1 rounded-lg border ${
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

              <h2 className="text-xl font-bold text-black dark:text-white mb-4">Description</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">{problem.description}</p>

              {/* Examples */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-black dark:text-white mb-3">Examples</h3>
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
                <h3 className="text-lg font-semibold text-black dark:text-white mb-3">Constraints</h3>
                <ul className="space-y-2">
                  {problem.constraints.map((constraint: string, idx: number) => (
                    <li key={idx} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                      <span className="text-orange-600 dark:text-orange-400 mt-1">•</span>
                      {constraint}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>

          {/* Right Panel - Code Editor */}
          <div className="space-y-6">
            <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-black dark:text-white">Solution</h2>
                <div className="flex items-center gap-4">
                  {/* Language Selector */}
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-semibold text-black dark:text-white">Language:</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-black dark:text-white text-sm font-medium"
                    >
                      <option value="typescript">TypeScript</option>
                      <option value="javascript">JavaScript</option>
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                      <option value="cpp">C++</option>
                      <option value="csharp">C#</option>
                      <option value="go">Go</option>
                      <option value="rust">Rust</option>
                    </select>
                  </div>

                  {/* Font Size Control */}
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-semibold text-black dark:text-white">Size:</label>
                    <input
                      type="range"
                      min="10"
                      max="24"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-24"
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400 w-8">{fontSize}px</span>
                  </div>
                </div>
              </div>

              {/* Code Editor */}
              <CodeEditor value={code} onChange={setCode} language={language} fontSize={fontSize} />

              {/* Action Buttons */}
              <div className="flex gap-3 mt-4">
                <Button
                  onClick={handleRunTests}
                  disabled={isRunning}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white font-semibold"
                >
                  {isRunning ? "Running..." : "Run Tests"}
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || submitted}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-semibold"
                >
                  {isSubmitting ? "Submitting..." : submitted ? "Submitted ✓" : "Submit"}
                </Button>
              </div>
            </Card>

            {(executionOutput || executionError) && (
              <Card
                className={`p-4 border ${
                  executionError
                    ? "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
                    : "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                }`}
              >
                <p
                  className={`font-semibold text-center ${
                    executionError ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"
                  }`}
                >
                  {executionError || executionOutput}
                </p>
              </Card>
            )}

            {/* Test Cases */}
            <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 p-6">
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

              <div className="space-y-3">
                {testCases.map((testCase) => (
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
                      <span className="text-sm font-semibold text-black dark:text-white">Test Case {testCase.id}</span>
                      {testCase.passed !== undefined && (
                        <span
                          className={`text-xs font-bold ${testCase.passed ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
                        >
                          {testCase.passed ? "✓ PASSED" : "✗ FAILED"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-700 dark:text-gray-300 mb-1">
                      <span className="text-black dark:text-white font-semibold">Input:</span> {testCase.input}
                    </p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">
                      <span className="text-black dark:text-white font-semibold">Expected:</span> {testCase.expected}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Success Message */}
            {submitted && (
              <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 p-4">
                <p className="text-green-600 dark:text-green-400 font-semibold text-center">
                  ✓ Problem Submitted Successfully! Great job!
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
