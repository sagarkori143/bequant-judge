/**
 * Judge0 API Client Library
 * Complete implementation for interacting with Judge0 API
 */

export interface Language {
  id: number
  name: string
  is_archived?: boolean
  source_file?: string
  compile_cmd?: string
  run_cmd?: string
}

export interface SubmissionRequest {
  source_code: string
  language_id: number
  stdin?: string
  expected_output?: string
  compiler_options?: string
  command_line_arguments?: string
  cpu_time_limit?: number
  cpu_extra_time?: number
  wall_time_limit?: number
  memory_limit?: number
  stack_limit?: number
  max_processes_and_or_threads?: number
  enable_per_process_and_thread_time_limit?: boolean
  enable_per_process_and_thread_memory_limit?: boolean
  max_file_size?: number
  base64_encoded?: boolean
}

export interface Judge0Status {
  id: number
  description: string
}

export interface Judge0Result {
  stdout: string | null
  stderr: string | null
  compile_output: string | null
  message: string | null
  status: Judge0Status
  time: string | null
  memory: number | null
  token: string
}

export interface SubmissionResponse {
  token: string
}

export interface BatchSubmissionRequest {
  submissions: SubmissionRequest[]
}

export interface BatchSubmissionResponse {
  tokens: string[]
}

export interface BatchResultResponse {
  submissions: Judge0Result[]
}

export class Judge0Client {
  private baseUrl: string
  private useBase64: boolean
  private defaultHeaders: HeadersInit

  constructor(
    baseUrl: string,
    useBase64: boolean = true,
    apiKey?: string
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, "") // Remove trailing slash
    this.useBase64 = useBase64

    this.defaultHeaders = {
      "Content-Type": "application/json",
    }

    if (apiKey) {
      this.defaultHeaders = {
        ...this.defaultHeaders,
        Authorization: `Bearer ${apiKey}`,
      }
    }
  }

  /**
   * Encode text to base64
   */
  private encode(text: string): string {
    if (!this.useBase64 || !text) return text
    // Handle both browser and Node.js environments
    if (typeof btoa !== "undefined") {
      return btoa(unescape(encodeURIComponent(text)))
    }
    // Node.js environment
    if (typeof Buffer !== "undefined") {
      return Buffer.from(text, "utf-8").toString("base64")
    }
    return text
  }

  /**
   * Decode base64 to text
   */
  private decode(text: string | null): string {
    if (!text || !this.useBase64) return text || ""
    // Handle both browser and Node.js environments
    if (typeof atob !== "undefined") {
      return decodeURIComponent(escape(atob(text)))
    }
    // Node.js environment
    if (typeof Buffer !== "undefined") {
      return Buffer.from(text, "base64").toString("utf-8")
    }
    return text
  }

  /**
   * Get all supported languages
   */
  async getLanguages(): Promise<Language[]> {
    const response = await fetch(`${this.baseUrl}/languages`, {
      headers: this.defaultHeaders,
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch languages: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Get language details by ID
   */
  async getLanguage(id: number): Promise<Language> {
    const response = await fetch(`${this.baseUrl}/languages/${id}`, {
      headers: this.defaultHeaders,
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch language: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Submit code for execution (async - recommended)
   */
  async submitCode(
    code: string,
    languageId: number,
    options: {
      input?: string
      expectedOutput?: string
      compilerOptions?: string
      commandLineArgs?: string
      cpuTimeLimit?: number
      memoryLimit?: number
      wallTimeLimit?: number
      wait?: boolean
    } = {}
  ): Promise<SubmissionResponse | Judge0Result> {
    const {
      input = "",
      expectedOutput,
      compilerOptions,
      commandLineArgs,
      cpuTimeLimit,
      memoryLimit,
      wallTimeLimit,
      wait = false,
    } = options

    const body: SubmissionRequest = {
      source_code: this.encode(code),
      language_id: languageId,
      stdin: this.encode(input),
      base64_encoded: this.useBase64,
    }

    if (expectedOutput !== undefined) {
      body.expected_output = this.encode(expectedOutput)
    }

    if (compilerOptions) {
      body.compiler_options = compilerOptions
    }

    if (commandLineArgs) {
      body.command_line_arguments = commandLineArgs
    }

    if (cpuTimeLimit) {
      body.cpu_time_limit = cpuTimeLimit
    }

    if (memoryLimit) {
      body.memory_limit = memoryLimit
    }

    if (wallTimeLimit) {
      body.wall_time_limit = wallTimeLimit
    }

    const waitParam = wait ? "true" : "false"
    const response = await fetch(
      `${this.baseUrl}/submissions?base64_encoded=${this.useBase64}&wait=${waitParam}`,
      {
        method: "POST",
        headers: this.defaultHeaders,
        body: JSON.stringify(body),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Submission failed: ${response.statusText} - ${errorText}`)
    }

    const result = await response.json()

    // If wait=true, decode the result fields
    if (wait && result.stdout !== undefined) {
      return {
        ...result,
        stdout: this.decode(result.stdout),
        stderr: this.decode(result.stderr),
        compile_output: this.decode(result.compile_output),
        message: this.decode(result.message),
      } as Judge0Result
    }

    return result as SubmissionResponse
  }

  /**
   * Get submission result by token
   */
  async getResult(
    token: string,
    fields?: string[]
  ): Promise<Judge0Result> {
    const fieldsParam = fields ? `&fields=${fields.join(",")}` : ""
    const response = await fetch(
      `${this.baseUrl}/submissions/${token}?base64_encoded=${this.useBase64}${fieldsParam}`,
      {
        headers: this.defaultHeaders,
      }
    )

    if (!response.ok) {
      throw new Error(`Failed to get result: ${response.statusText}`)
    }

    const result = await response.json()

    // Decode base64 fields
    return {
      ...result,
      stdout: this.decode(result.stdout),
      stderr: this.decode(result.stderr),
      compile_output: this.decode(result.compile_output),
      message: this.decode(result.message),
    }
  }

  /**
   * Poll for submission result until completion
   */
  async pollForResult(
    token: string,
    options: {
      onUpdate?: (result: Judge0Result) => void
      maxAttempts?: number
      interval?: number
      fields?: string[]
    } = {}
  ): Promise<Judge0Result> {
    const {
      onUpdate,
      maxAttempts = 60,
      interval = 1000,
      fields,
    } = options

    for (let i = 0; i < maxAttempts; i++) {
      const result = await this.getResult(token, fields)

      if (onUpdate) {
        onUpdate(result)
      }

      // Status 1 = In Queue, 2 = Processing, 3+ = Finished
      if (result.status.id > 2) {
        return result
      }

      await new Promise((resolve) => setTimeout(resolve, interval))
    }

    throw new Error("Submission timed out after maximum polling attempts")
  }

  /**
   * Submit multiple code executions (batch)
   */
  async submitBatch(
    submissions: Array<{
      code: string
      languageId: number
      input?: string
      compilerOptions?: string
    }>
  ): Promise<BatchSubmissionResponse> {
    const batchSubmissions: SubmissionRequest[] = submissions.map((sub) => ({
      source_code: this.encode(sub.code),
      language_id: sub.languageId,
      stdin: this.encode(sub.input || ""),
      compiler_options: sub.compilerOptions,
      base64_encoded: this.useBase64,
    }))

    const response = await fetch(
      `${this.baseUrl}/submissions/batch?base64_encoded=${this.useBase64}`,
      {
        method: "POST",
        headers: this.defaultHeaders,
        body: JSON.stringify({
          submissions: batchSubmissions,
        }),
      }
    )

    if (!response.ok) {
      throw new Error(`Batch submission failed: ${response.statusText}`)
    }

    return await response.json()
  }

  /**
   * Get results for multiple submissions (batch)
   */
  async getBatchResults(
    tokens: string[],
    fields?: string[]
  ): Promise<BatchResultResponse> {
    const tokensParam = tokens.join(",")
    const fieldsParam = fields ? `&fields=${fields.join(",")}` : ""
    const response = await fetch(
      `${this.baseUrl}/submissions/batch?tokens=${tokensParam}&base64_encoded=${this.useBase64}${fieldsParam}`,
      {
        headers: this.defaultHeaders,
      }
    )

    if (!response.ok) {
      throw new Error(`Failed to get batch results: ${response.statusText}`)
    }

    const result = await response.json()

    // Decode base64 fields for all submissions
    return {
      submissions: result.submissions.map((sub: Judge0Result) => ({
        ...sub,
        stdout: this.decode(sub.stdout),
        stderr: this.decode(sub.stderr),
        compile_output: this.decode(sub.compile_output),
        message: this.decode(sub.message),
      })),
    }
  }

  /**
   * Delete a submission
   */
  async deleteSubmission(token: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}/submissions/${token}`,
      {
        method: "DELETE",
        headers: this.defaultHeaders,
      }
    )

    if (!response.ok) {
      throw new Error(`Failed to delete submission: ${response.statusText}`)
    }
  }

  /**
   * Get status description by ID
   */
  static getStatusDescription(statusId: number): string {
    const statusMap: Record<number, string> = {
      1: "In Queue",
      2: "Processing",
      3: "Accepted",
      4: "Wrong Answer",
      5: "Time Limit Exceeded",
      6: "Compilation Error",
      7: "Runtime Error (SIGSEGV)",
      8: "Runtime Error (SIGXFSZ)",
      9: "Runtime Error (SIGFPE)",
      10: "Runtime Error (SIGABRT)",
      11: "Runtime Error (NZEC)",
      12: "Runtime Error (Other)",
      13: "Internal Error",
      14: "Exec Format Error",
    }
    return statusMap[statusId] || "Unknown Status"
  }

  /**
   * Check if status indicates success
   */
  static isSuccess(statusId: number): boolean {
    return statusId === 3
  }

  /**
   * Check if status indicates error
   */
  static isError(statusId: number): boolean {
    return statusId >= 6 && statusId <= 14
  }

  /**
   * Check if submission is still processing
   */
  static isProcessing(statusId: number): boolean {
    return statusId === 1 || statusId === 2
  }
}

/**
 * Language ID constants for common languages
 */
export const LANGUAGE_IDS = {
  ASSEMBLY: 45,
  BASH: 46,
  BASIC: 47,
  C_CLANG: 75,
  CPP_CLANG: 76,
  C_GCC_7: 48,
  C_GCC_8: 49,
  C_GCC_9: 50,
  CSHARP: 51,
  CPP_GCC_7: 52,
  CPP_GCC_8: 53,
  CPP_GCC_9: 54, // Your C++20 setup uses GCC 12, but reports as GCC 9
  COMMON_LISP: 55,
  D: 56,
  ELIXIR: 57,
  ERLANG: 58,
  FORTRAN: 59,
  GO: 60,
  HASKELL: 61,
  JAVA: 62,
  JAVASCRIPT: 63,
  KOTLIN: 78,
  LUA: 64,
  OCAML: 65,
  OCTAVE: 66,
  PASCAL: 67,
  PHP: 68,
  PYTHON_2: 70,
  PYTHON_3: 71,
  RUBY: 72,
  RUST: 73,
  TYPESCRIPT: 74,
  OBJECTIVE_C: 79,
  R: 80,
  SCALA: 81,
  SQL: 82,
  SWIFT: 83,
  VISUAL_BASIC: 84,
  PERL: 85,
  CLOJURE: 86,
  FSHARP: 87,
  GROOVY: 88,
  COBOL: 77,
} as const

/**
 * Helper function to create a Judge0 client
 */
export function createJudge0Client(
  baseUrl: string = process.env.NEXT_PUBLIC_JUDGE0_BASE_URL || "",
  useBase64: boolean = true,
  apiKey?: string
): Judge0Client {
  return new Judge0Client(baseUrl, useBase64, apiKey)
}

