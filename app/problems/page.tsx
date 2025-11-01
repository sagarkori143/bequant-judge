"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

interface Problem {
  id: number
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  category: string
  acceptance: number
  solved: boolean
}

const PROBLEMS: Problem[] = [
  {
    id: 0,
    title: "Count Unique Characters",
    difficulty: "Easy",
    category: "String",
    acceptance: 85.2,
    solved: false,
  },
  {
    id: 1,
    title: "Two Sum",
    difficulty: "Easy",
    category: "Array",
    acceptance: 47.3,
    solved: true,
  },
  {
    id: 2,
    title: "Add Two Numbers",
    difficulty: "Medium",
    category: "Linked List",
    acceptance: 32.1,
    solved: false,
  },
  {
    id: 3,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    category: "String",
    acceptance: 33.2,
    solved: false,
  },
  {
    id: 4,
    title: "Median of Two Sorted Arrays",
    difficulty: "Hard",
    category: "Array",
    acceptance: 27.5,
    solved: false,
  },
  {
    id: 5,
    title: "Longest Palindromic Substring",
    difficulty: "Medium",
    category: "String",
    acceptance: 32.4,
    solved: true,
  },
  {
    id: 6,
    title: "ZigZag Conversion",
    difficulty: "Medium",
    category: "String",
    acceptance: 38.9,
    solved: false,
  },
  {
    id: 7,
    title: "Reverse Integer",
    difficulty: "Easy",
    category: "Math",
    acceptance: 26.1,
    solved: true,
  },
  {
    id: 8,
    title: "String to Integer (atoi)",
    difficulty: "Medium",
    category: "String",
    acceptance: 14.6,
    solved: false,
  },
  {
    id: 9,
    title: "Palindrome Number",
    difficulty: "Easy",
    category: "Math",
    acceptance: 51.8,
    solved: false,
  },
  {
    id: 10,
    title: "Regular Expression Matching",
    difficulty: "Hard",
    category: "String",
    acceptance: 26.8,
    solved: false,
  },
  {
    id: 11,
    title: "Container With Most Water",
    difficulty: "Medium",
    category: "Array",
    acceptance: 52.1,
    solved: true,
  },
  {
    id: 12,
    title: "Integer to Roman",
    difficulty: "Medium",
    category: "String",
    acceptance: 58.3,
    solved: false,
  },
  {
    id: 13,
    title: "Roman to Integer",
    difficulty: "Easy",
    category: "String",
    acceptance: 57.2,
    solved: false,
  },
  {
    id: 14,
    title: "Longest Common Prefix",
    difficulty: "Easy",
    category: "String",
    acceptance: 34.5,
    solved: false,
  },
  {
    id: 15,
    title: "3Sum",
    difficulty: "Medium",
    category: "Array",
    acceptance: 32.8,
    solved: false,
  },
  {
    id: 16,
    title: "3Sum Closest",
    difficulty: "Medium",
    category: "Array",
    acceptance: 45.2,
    solved: false,
  },
  {
    id: 17,
    title: "Letter Combinations of a Phone Number",
    difficulty: "Medium",
    category: "String",
    acceptance: 53.1,
    solved: false,
  },
  {
    id: 18,
    title: "4Sum",
    difficulty: "Medium",
    category: "Array",
    acceptance: 35.7,
    solved: false,
  },
  {
    id: 19,
    title: "Remove Nth Node From End of List",
    difficulty: "Medium",
    category: "Linked List",
    acceptance: 34.9,
    solved: false,
  },
  {
    id: 20,
    title: "Valid Parentheses",
    difficulty: "Easy",
    category: "Stack",
    acceptance: 40.2,
    solved: false,
  },
  {
    id: 21,
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    category: "Linked List",
    acceptance: 60.3,
    solved: false,
  },
  {
    id: 22,
    title: "Generate Parentheses",
    difficulty: "Medium",
    category: "Backtracking",
    acceptance: 70.1,
    solved: false,
  },
  {
    id: 23,
    title: "Merge k Sorted Lists",
    difficulty: "Hard",
    category: "Linked List",
    acceptance: 38.5,
    solved: false,
  },
  {
    id: 24,
    title: "Swap Nodes in Pairs",
    difficulty: "Medium",
    category: "Linked List",
    acceptance: 58.7,
    solved: false,
  },
  {
    id: 25,
    title: "Reverse Nodes in k-Group",
    difficulty: "Hard",
    category: "Linked List",
    acceptance: 48.2,
    solved: false,
  },
  {
    id: 26,
    title: "Remove Duplicates from Sorted Array",
    difficulty: "Easy",
    category: "Array",
    acceptance: 51.4,
    solved: false,
  },
  {
    id: 27,
    title: "Remove Element",
    difficulty: "Easy",
    category: "Array",
    acceptance: 52.8,
    solved: false,
  },
  {
    id: 28,
    title: "Find the Index of the First Occurrence in a String",
    difficulty: "Easy",
    category: "String",
    acceptance: 36.9,
    solved: false,
  },
  {
    id: 29,
    title: "Divide Two Integers",
    difficulty: "Medium",
    category: "Math",
    acceptance: 16.3,
    solved: false,
  },
  {
    id: 30,
    title: "Substring with Concatenation of All Words",
    difficulty: "Hard",
    category: "String",
    acceptance: 24.1,
    solved: false,
  },
]

export default function ProblemsPage() {
  const router = useRouter()
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const difficulties = ["Easy", "Medium", "Hard"]
  const categories = ["Array", "String", "Linked List", "Math", "Stack", "Backtracking"]

  const filteredProblems = PROBLEMS.filter((problem) => {
    const difficultyMatch = !selectedDifficulty || problem.difficulty === selectedDifficulty
    const categoryMatch = !selectedCategory || problem.category === selectedCategory
    return difficultyMatch && categoryMatch
  })

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "text-green-600 dark:text-green-400"
      case "Medium":
        return "text-orange-600 dark:text-orange-400"
      case "Hard":
        return "text-red-600 dark:text-red-400"
      default:
        return "text-gray-600 dark:text-gray-400"
    }
  }

  const getDifficultyBgColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
      case "Medium":
        return "bg-orange-50 dark:bg-orange-950 border-orange-200 dark:border-orange-800"
      case "Hard":
        return "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800"
      default:
        return "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <Link href="/">
            <Button
              variant="ghost"
              className="mb-6 text-black dark:text-white hover:text-orange-600 dark:hover:text-orange-400"
            >
              ← Back to Home
            </Button>
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold text-black dark:text-white mb-4">Problems</h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {filteredProblems.length} problems available. Choose your difficulty and start solving.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-6">
          <div>
            <p className="text-sm font-semibold text-black dark:text-white mb-3">Difficulty</p>
            <div className="flex gap-2">
              {difficulties.map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                  className={`px-4 py-2 rounded-lg border font-medium transition-all duration-200 ${
                    selectedDifficulty === diff
                      ? `${getDifficultyBgColor(diff)} ${getDifficultyColor(diff)} border-current`
                      : "bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-black dark:text-white hover:border-gray-400 dark:hover:border-gray-600"
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-black dark:text-white mb-3">Category</p>
            <div className="flex gap-2 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                  className={`px-4 py-2 rounded-lg border font-medium transition-all duration-200 ${
                    selectedCategory === cat
                      ? "bg-orange-100 dark:bg-orange-950 border-orange-600 dark:border-orange-400 text-orange-600 dark:text-orange-400"
                      : "bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-black dark:text-white hover:border-gray-400 dark:hover:border-gray-600"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Problems Table */}
        <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-black dark:text-white">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-black dark:text-white">Title</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-black dark:text-white">Difficulty</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-black dark:text-white">Category</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-black dark:text-white">Acceptance</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((problem) => (
                  <tr
                    key={problem.id}
                    className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors cursor-pointer"
                    onClick={() => router.push(`/arena/${problem.id}`)}
                  >
                    <td className="px-6 py-4">
                      {problem.solved && (
                        <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-950 border border-green-600 dark:border-green-400 flex items-center justify-center">
                          <div className="w-2 h-2 bg-green-600 dark:bg-green-400 rounded-full" />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-black dark:text-white hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                      {problem.title}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-semibold ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{problem.category}</td>
                    <td className="px-6 py-4 text-sm font-medium text-black dark:text-white">{problem.acceptance}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {filteredProblems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No problems match your filters. Try adjusting them!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
