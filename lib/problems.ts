// Problem data loader utility
import problem0 from "@/data/problems/0.json"
import problem1 from "@/data/problems/1.json"
import problem2 from "@/data/problems/2.json"
import problem3 from "@/data/problems/3.json"
import problem4 from "@/data/problems/4.json"
import problem5 from "@/data/problems/5.json"
import problem6 from "@/data/problems/6.json"
import problem7 from "@/data/problems/7.json"
import problem8 from "@/data/problems/8.json"
import problem9 from "@/data/problems/9.json"
import problem10 from "@/data/problems/10.json"
import problem11 from "@/data/problems/11.json"
import problem12 from "@/data/problems/12.json"
import problem13 from "@/data/problems/13.json"
import problem14 from "@/data/problems/14.json"
import problem15 from "@/data/problems/15.json"
import problem16 from "@/data/problems/16.json"
import problem17 from "@/data/problems/17.json"
import problem18 from "@/data/problems/18.json"
import problem19 from "@/data/problems/19.json"
import problem20 from "@/data/problems/20.json"
import problem21 from "@/data/problems/21.json"
import problem22 from "@/data/problems/22.json"
import problem23 from "@/data/problems/23.json"
import problem24 from "@/data/problems/24.json"
import problem25 from "@/data/problems/25.json"
import problem26 from "@/data/problems/26.json"
import problem27 from "@/data/problems/27.json"
import problem28 from "@/data/problems/28.json"
import problem29 from "@/data/problems/29.json"
import problem30 from "@/data/problems/30.json"

export interface Problem {
  id: number
  title: string
  difficulty: "Easy" | "Medium" | "Hard"
  category: string
  description: string
  examples: Array<{
    input: string
    output: string
    explanation: string
  }>
  constraints: string[]
  testCases: Array<{
    id: number
    input: string
    expected: string
  }>
  templates?: {
    [language: string]: string // Language-specific templates (e.g., "cpp20", "python", "javascript")
  }
}

// Problem data cache
const PROBLEM_CACHE: Record<number, Problem> = {
  0: problem0 as Problem,
  1: problem1 as Problem,
  2: problem2 as Problem,
  3: problem3 as Problem,
  4: problem4 as Problem,
  5: problem5 as Problem,
  6: problem6 as Problem,
  7: problem7 as Problem,
  8: problem8 as Problem,
  9: problem9 as Problem,
  10: problem10 as Problem,
  11: problem11 as Problem,
  12: problem12 as Problem,
  13: problem13 as Problem,
  14: problem14 as Problem,
  15: problem15 as Problem,
  16: problem16 as Problem,
  17: problem17 as Problem,
  18: problem18 as Problem,
  19: problem19 as Problem,
  20: problem20 as Problem,
  21: problem21 as Problem,
  22: problem22 as Problem,
  23: problem23 as Problem,
  24: problem24 as Problem,
  25: problem25 as Problem,
  26: problem26 as Problem,
  27: problem27 as Problem,
  28: problem28 as Problem,
  29: problem29 as Problem,
  30: problem30 as Problem,
}

export function getProblem(id: number): Problem | null {
  return PROBLEM_CACHE[id] || null
}

export function getAllProblems(): Problem[] {
  return Object.values(PROBLEM_CACHE)
}

