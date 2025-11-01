"use server"

// Configuration for Judge0 API
// Set these environment variables in your .env.local file:
// JUDGE0_BASE_URL=your-judge0-instance-url
// JUDGE0_API_KEY=your-api-key (if required, otherwise leave empty)
// JUDGE0_USE_RAPIDAPI=true (only if using RapidAPI hosted version)
// JUDGE0_RAPIDAPI_HOST=judge0-ce.p.rapidapi.com (RapidAPI host if using RapidAPI)

const JUDGE0_BASE_URL = process.env.JUDGE0_BASE_URL || process.env.NEXT_PUBLIC_JUDGE0_BASE_URL || ""
const JUDGE0_API_KEY = process.env.JUDGE0_API_KEY || process.env.NEXT_PUBLIC_JUDGE0_API_KEY || ""
const USE_RAPIDAPI = process.env.JUDGE0_USE_RAPIDAPI === "true" || process.env.NEXT_PUBLIC_JUDGE0_USE_RAPIDAPI === "true" || false
const JUDGE0_RAPIDAPI_HOST = process.env.JUDGE0_RAPIDAPI_HOST || process.env.NEXT_PUBLIC_JUDGE0_RAPIDAPI_HOST || "judge0-ce.p.rapidapi.com"

if (!JUDGE0_BASE_URL) {
  throw new Error("JUDGE0_BASE_URL environment variable is required. Please set it in your .env.local file.")
}

// Determine if we should use base64 encoding
// Self-hosted instances require base64_encoded=true
// RapidAPI can use base64_encoded=false
const USE_BASE64 = !USE_RAPIDAPI

// Base64 encoding helper (Node.js compatible)
function encodeBase64(text: string): string {
  if (!text) return ""
  if (typeof Buffer !== "undefined") {
    return Buffer.from(text, "utf-8").toString("base64")
  }
  // Fallback for environments without Buffer (shouldn't happen in server actions)
  return btoa(unescape(encodeURIComponent(text)))
}

// Base64 decoding helper (Node.js compatible)
function decodeBase64(text: string | null): string {
  if (!text) return ""
  if (typeof Buffer !== "undefined") {
    return Buffer.from(text, "base64").toString("utf-8")
  }
  // Fallback for environments without Buffer
  return decodeURIComponent(escape(atob(text)))
}

// Get status description helper
function getStatusDescription(statusId: number): string {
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

// Get headers based on API type
const getHeaders = () => {
  if (USE_RAPIDAPI) {
    return {
      "Content-Type": "application/json",
      "X-RapidAPI-Key": JUDGE0_API_KEY,
      "X-RapidAPI-Host": JUDGE0_RAPIDAPI_HOST,
    }
  } else {
    // Self-hosted Judge0 instance headers
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }
    if (JUDGE0_API_KEY && JUDGE0_API_KEY !== "") {
      headers["Authorization"] = `Bearer ${JUDGE0_API_KEY}`
    }
    return headers
  }
}

// Language IDs mapping with versions
const LANGUAGE_IDS: Record<string, number> = {
  // JavaScript/TypeScript
  javascript: 63,
  typescript: 74,
  // Python
  python: 71,
  python3: 71,
  python2: 70,
  // Java
  java: 62,
  // C++ versions (all use language ID 54, but different compiler flags)
  cpp: 54,
  cpp14: 54,
  cpp17: 54,
  cpp20: 54,
  "c++": 54,
  "c++14": 54,
  "c++17": 54,
  "c++20": 54,
  // C#
  csharp: 51,
  // Go
  go: 60,
  // Rust
  rust: 73,
}

// Get compiler options based on language and version
function getCompilerOptions(language: string): string | undefined {
  // C++ version handling
  if (language.startsWith("cpp") || language.startsWith("c++")) {
    if (language.includes("14")) {
      return "-std=gnu++14 -O2 -pipe"
    } else if (language.includes("17")) {
      return "-std=gnu++17 -O2 -pipe"
    } else if (language.includes("20")) {
      return "-std=gnu++20 -O2 -pipe"
    }
    // Default to C++20
    return "-std=gnu++20 -O2 -pipe"
  }
  return undefined
}

export interface ExecuteCodeResult {
  output: string
  error: string
  compileError: string
  status: string
  statusId: number
  statusDescription: string
  time: string | null
  memory: number | null
  token: string | null
}

export async function executeCodeAction(
  code: string,
  language: string,
  input = "",
): Promise<ExecuteCodeResult> {
  console.log("[executeCodeAction] Starting execution", { language, inputLength: input.length, codeLength: code.length })
  try {
    const languageId = LANGUAGE_IDS[language] || 63
    const headers = getHeaders()
    const compilerOptions = getCompilerOptions(language)
    console.log("[executeCodeAction] Configuration", { languageId, JUDGE0_BASE_URL, USE_BASE64, hasApiKey: !!JUDGE0_API_KEY })

    // Prepare submission body
    const submissionBody: any = {
      language_id: languageId,
      base64_encoded: USE_BASE64,
    }

    // Encode source code and input
    if (USE_BASE64) {
      submissionBody.source_code = encodeBase64(code)
      submissionBody.stdin = encodeBase64(input)
    } else {
      submissionBody.source_code = code
      submissionBody.stdin = input
    }

    // Add compiler options if specified
    if (compilerOptions) {
      submissionBody.compiler_options = compilerOptions
    }

    // Submit code for execution (async)
    console.log("[executeCodeAction] Submitting code to:", `${JUDGE0_BASE_URL}/submissions`)
    const submitResponse = await fetch(
      `${JUDGE0_BASE_URL}/submissions?base64_encoded=${USE_BASE64}&wait=false`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(submissionBody),
      }
    )

    console.log("[executeCodeAction] Submit response status:", submitResponse.status, submitResponse.statusText)

    if (!submitResponse.ok) {
      const errorText = await submitResponse.text()
      console.error("[executeCodeAction] Submit failed:", errorText)
      throw new Error(`Failed to submit code: ${submitResponse.statusText} - ${errorText}`)
    }

    const submission = await submitResponse.json()
    console.log("[executeCodeAction] Submission response:", { token: submission.token, status: submission.status })
    const token = submission.token

    if (!token) {
      console.error("[executeCodeAction] No token in submission response:", submission)
      throw new Error("No token received from submission")
    }

    // Poll for results
    let result = null
    let attempts = 0
    const maxAttempts = 60 // Increased for longer executions
    const pollInterval = 1000 // 1 second intervals (as per API guide)

    while (attempts < maxAttempts) {
      console.log(`[executeCodeAction] Polling attempt ${attempts + 1}/${maxAttempts} for token:`, token)
      const resultResponse = await fetch(
        `${JUDGE0_BASE_URL}/submissions/${token}?base64_encoded=${USE_BASE64}&fields=stdout,stderr,compile_output,status,status_id,time,memory,message`,
        {
          headers,
        }
      )

      if (!resultResponse.ok) {
        const errorText = await resultResponse.text()
        console.error("[executeCodeAction] Poll failed:", resultResponse.status, errorText)
        throw new Error(`Failed to fetch results: ${resultResponse.statusText}`)
      }

      result = await resultResponse.json()
      // Handle both result.status.id and result.status_id (API may return either format)
      const currentStatusId = result.status?.id || result.status_id
      
      console.log(`[executeCodeAction] Poll result:`, { 
        statusId: currentStatusId, 
        status: result.status,
        status_id: result.status_id,
        hasStdout: !!result.stdout,
        hasStderr: !!result.stderr,
        hasCompileOutput: !!result.compile_output,
        compileOutputPreview: result.compile_output ? (typeof result.compile_output === 'string' ? result.compile_output.substring(0, 100) : 'object') : null,
        message: result.message,
        allKeys: Object.keys(result)
      })

      // Status 1 = In Queue, 2 = Processing, 3+ = Finished
      if (currentStatusId && currentStatusId > 2) {
        console.log("[executeCodeAction] Execution completed with status:", currentStatusId)
        // Ensure result.status object exists for downstream code
        if (!result.status && currentStatusId) {
          result.status = { id: currentStatusId, description: getStatusDescription(currentStatusId) }
        }
        
        // If compilation error, try to get compile_output (may need decoding or retry)
        if (currentStatusId === 6) {
          // Decode if it exists but is still base64
          if (result.compile_output && typeof result.compile_output === 'string' && USE_BASE64) {
            // Check if it looks like base64 (no spaces, alphanumeric + / + =)
            if (/^[A-Za-z0-9+/=]+$/.test(result.compile_output) && result.compile_output.length > 0) {
              try {
                result.compile_output = decodeBase64(result.compile_output)
              } catch (e) {
                console.log("[executeCodeAction] Failed to decode compile_output:", e)
              }
            }
          }
          
          // If still no compile_output, try fetching again without fields restriction
          if (!result.compile_output || result.compile_output.trim() === '') {
            console.log("[executeCodeAction] Compilation error detected but no compile_output, fetching again...")
            // Wait a bit more for compile_output to be available
            await new Promise((resolve) => setTimeout(resolve, 1000))
            // Try without fields parameter first to get all fields
            const retryResponse = await fetch(
              `${JUDGE0_BASE_URL}/submissions/${token}?base64_encoded=${USE_BASE64}`,
              { headers }
            )
            if (retryResponse.ok) {
              const retryData = await retryResponse.json()
              console.log("[executeCodeAction] Retry fetch result (all fields):", {
                ...retryData,
                compile_output_preview: retryData.compile_output ? String(retryData.compile_output).substring(0, 200) : null,
                stderr_preview: retryData.stderr ? String(retryData.stderr).substring(0, 200) : null,
                message_preview: retryData.message ? String(retryData.message).substring(0, 200) : null,
                allKeys: Object.keys(retryData)
              })
              // Decode base64 if needed
              if (retryData.compile_output) {
                result.compile_output = USE_BASE64 ? decodeBase64(retryData.compile_output) : retryData.compile_output
              }
              if (retryData.message && !result.message) {
                result.message = USE_BASE64 ? decodeBase64(retryData.message) : retryData.message
              }
              if (retryData.stderr && !result.stderr) {
                result.stderr = USE_BASE64 ? decodeBase64(retryData.stderr) : retryData.stderr
              }
              // Also check stderr if compile_output is still missing
              if ((!result.compile_output || result.compile_output.trim() === '') && retryData.stderr) {
                result.compile_output = USE_BASE64 ? decodeBase64(retryData.stderr) : retryData.stderr
              }
            }
          }
        }
        
        break
      }

      await new Promise((resolve) => setTimeout(resolve, pollInterval))
      attempts++
    }

    // Get status ID from either format
    const finalStatusId = result.status?.id || result.status_id
    if (!result || !finalStatusId) {
      console.error("[executeCodeAction] No result after polling:", { attempts, result })
      throw new Error("Submission timed out or no result received")
    }

    // Ensure result.status object exists
    if (!result.status && finalStatusId) {
      result.status = { id: finalStatusId, description: getStatusDescription(finalStatusId) }
    }

    // Decode base64 fields if needed
    const output = USE_BASE64 && result.stdout ? decodeBase64(result.stdout) : (result.stdout || "")
    const stderr = USE_BASE64 && result.stderr ? decodeBase64(result.stderr) : (result.stderr || "")
    let compileError = USE_BASE64 && result.compile_output ? decodeBase64(result.compile_output) : (result.compile_output || "")
    
    // If compilation error but no compile_output, provide helpful message
    if (finalStatusId === 6 && !compileError && !stderr) {
      compileError = "Compilation failed. This could be due to:\n- Syntax errors in your code\n- Missing includes or declarations\n- Incorrect return types\n- Type mismatches\n\nPlease check your code syntax and ensure all required headers are included."
    }
    
    console.log("[executeCodeAction] Decoded results:", {
      statusId: finalStatusId,
      outputLength: output.length,
      output: output.substring(0, 100),
      stderrLength: stderr.length,
      stderr: stderr.substring(0, 100),
      compileErrorLength: compileError.length,
      compileError: compileError.substring(0, 200),
      rawCompileOutput: result.compile_output ? String(result.compile_output).substring(0, 100) : null,
      hasRawCompileOutput: !!result.compile_output,
      resultKeys: Object.keys(result)
    })
    
    const statusId = finalStatusId
    const statusDescription = getStatusDescription(statusId)

    const finalResult = {
      output: output.trim(),
      error: stderr.trim(),
      compileError: compileError.trim(),
      status: statusId === 3 ? "Accepted" : statusId === 4 ? "Wrong Answer" : statusId === 5 ? "Time Limit Exceeded" : statusId === 6 ? "Compilation Error" : "Error",
      statusId,
      statusDescription,
      time: result.time || null,
      memory: result.memory || null,
      token: token || null,
    }
    
    console.log("[executeCodeAction] Final result:", finalResult)
    return finalResult
  } catch (error: any) {
    console.error("Judge0 execution error:", error)
    return {
      output: "",
      error: error.message || "Failed to execute code. Please try again.",
      compileError: "",
      status: "Error",
      statusId: 13, // Internal Error
      statusDescription: "Internal Error",
      time: null,
      memory: null,
      token: null,
    }
  }
}

// Batch execution for multiple test cases (MUCH FASTER!)
export interface BatchExecuteCodeResult {
  results: ExecuteCodeResult[]
}

export async function executeCodeBatchAction(
  code: string,
  language: string,
  inputs: string[],
): Promise<BatchExecuteCodeResult> {
  console.log("[executeCodeBatchAction] Starting batch execution", { 
    language, 
    testCaseCount: inputs.length, 
    codeLength: code.length 
  })
  
  try {
    const languageId = LANGUAGE_IDS[language] || 63
    const headers = getHeaders()
    const compilerOptions = getCompilerOptions(language)
    
    // Prepare batch submissions - same code, different inputs
    const submissions = inputs.map((input) => {
      const submission: any = {
        language_id: languageId,
        base64_encoded: USE_BASE64,
      }
      
      if (USE_BASE64) {
        submission.source_code = encodeBase64(code)
        submission.stdin = encodeBase64(input)
      } else {
        submission.source_code = code
        submission.stdin = input
      }
      
      if (compilerOptions) {
        submission.compiler_options = compilerOptions
      }
      
      return submission
    })
    
    // Submit all test cases in one batch request
    console.log("[executeCodeBatchAction] Submitting batch to:", `${JUDGE0_BASE_URL}/submissions/batch`)
    const batchResponse = await fetch(
      `${JUDGE0_BASE_URL}/submissions/batch?base64_encoded=${USE_BASE64}`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ submissions }),
      }
    )
    
    if (!batchResponse.ok) {
      const errorText = await batchResponse.text()
      console.error("[executeCodeBatchAction] Batch submit failed:", errorText)
      throw new Error(`Failed to submit batch: ${batchResponse.statusText} - ${errorText}`)
    }
    
    const batchSubmission = await batchResponse.json()
    console.log("[executeCodeBatchAction] Batch submission response:", JSON.stringify(batchSubmission, null, 2))
    console.log("[executeCodeBatchAction] Response type:", Array.isArray(batchSubmission) ? "array" : typeof batchSubmission)
    console.log("[executeCodeBatchAction] Response keys:", Object.keys(batchSubmission || {}))
    
    // Handle different response formats
    let tokens: string[] = []
    if (Array.isArray(batchSubmission)) {
      // If response is an array of objects with tokens
      tokens = batchSubmission.map((item: any) => item.token || item).filter((t: any) => t && typeof t === 'string')
      console.log("[executeCodeBatchAction] Extracted tokens from array:", tokens)
    } else if (batchSubmission?.tokens && Array.isArray(batchSubmission.tokens)) {
      tokens = batchSubmission.tokens.filter((t: any) => t && typeof t === 'string')
      console.log("[executeCodeBatchAction] Extracted tokens from tokens array:", tokens)
    } else if (batchSubmission?.submissions && Array.isArray(batchSubmission.submissions)) {
      // Response might already contain submissions with tokens
      tokens = batchSubmission.submissions.map((sub: any) => sub.token || sub).filter((t: any) => t && typeof t === 'string')
      console.log("[executeCodeBatchAction] Extracted tokens from submissions array:", tokens)
    } else {
      // Try to find any string arrays that might be tokens
      console.log("[executeCodeBatchAction] Trying to find tokens in nested structure...")
      for (const [key, value] of Object.entries(batchSubmission || {})) {
        if (Array.isArray(value)) {
          const possibleTokens = value.map((item: any) => {
            if (typeof item === 'string') return item
            if (item && typeof item === 'object' && item.token) return item.token
            return null
          }).filter((t: any) => t && typeof t === 'string')
          if (possibleTokens.length > 0) {
            tokens = possibleTokens
            console.log(`[executeCodeBatchAction] Found tokens in key "${key}":`, tokens)
            break
          }
        }
      }
    }
    
    if (tokens.length === 0) {
      console.error("[executeCodeBatchAction] No tokens received, full response:", batchSubmission)
      // Check if the response contains error information
      const errorMsg = (batchSubmission as any).error || (batchSubmission as any).message || "Batch submission failed"
      throw new Error(errorMsg)
    }
    
    if (tokens.length !== inputs.length) {
      console.warn(`[executeCodeBatchAction] Token count mismatch: expected ${inputs.length}, got ${tokens.length}`)
      // Use only the tokens we have, but create placeholder results for missing ones
      if (tokens.length < inputs.length) {
        // Some submissions failed - we'll handle this in the results processing
        console.warn(`[executeCodeBatchAction] Only ${tokens.length} tokens received out of ${inputs.length} submissions`)
      }
    }
    
    console.log("[executeCodeBatchAction] Batch submitted, got tokens:", tokens)
    
    // Poll all results together using batch endpoint
    let allCompleted = false
    let attempts = 0
    const maxAttempts = 60
    const pollInterval = 1000
    
    let batchResults: any[] = []
    
    while (!allCompleted && attempts < maxAttempts) {
      console.log(`[executeCodeBatchAction] Batch polling attempt ${attempts + 1}/${maxAttempts}`)
      
      const batchGetResponse = await fetch(
        `${JUDGE0_BASE_URL}/submissions/batch?tokens=${tokens.join(",")}&base64_encoded=${USE_BASE64}&fields=stdout,stderr,compile_output,status,status_id,time,memory,message`,
        { headers }
      )
      
      if (!batchGetResponse.ok) {
        const errorText = await batchGetResponse.text()
        console.error("[executeCodeBatchAction] Batch poll failed:", errorText)
        throw new Error(`Failed to fetch batch results: ${batchGetResponse.statusText}`)
      }
      
      const batchData = await batchGetResponse.json()
      batchResults = batchData.submissions || []
      
      // Check if all are complete (status_id > 2)
      allCompleted = batchResults.every((result: any) => {
        const statusId = result.status?.id || result.status_id
        return statusId && statusId > 2
      })
      
      if (allCompleted) {
        console.log("[executeCodeBatchAction] All submissions completed")
        break
      }
      
      await new Promise((resolve) => setTimeout(resolve, pollInterval))
      attempts++
    }
    
    if (attempts >= maxAttempts) {
      console.error("[executeCodeBatchAction] Batch polling timed out")
      throw new Error("Batch execution timed out")
    }
    
    // Process results
    const processedResults: ExecuteCodeResult[] = batchResults.map((result: any, index: number) => {
      const statusId = result.status?.id || result.status_id
      
      // Ensure status object exists
      if (!result.status && statusId) {
        result.status = { id: statusId, description: getStatusDescription(statusId) }
      }
      
      // Decode base64 fields
      const output = USE_BASE64 && result.stdout ? decodeBase64(result.stdout) : (result.stdout || "")
      const stderr = USE_BASE64 && result.stderr ? decodeBase64(result.stderr) : (result.stderr || "")
      let compileError = USE_BASE64 && result.compile_output ? decodeBase64(result.compile_output) : (result.compile_output || "")
      
      // Fallback for compilation errors
      if (statusId === 6 && !compileError && !stderr) {
        compileError = "Compilation failed. Check your code syntax."
      }
      
      return {
        output: output.trim(),
        error: stderr.trim(),
        compileError: compileError.trim(),
        status: statusId === 3 ? "Accepted" : statusId === 4 ? "Wrong Answer" : statusId === 5 ? "Time Limit Exceeded" : statusId === 6 ? "Compilation Error" : "Error",
        statusId,
        statusDescription: getStatusDescription(statusId),
        time: result.time || null,
        memory: result.memory || null,
        token: tokens[index] || null,
      }
    })
    
    console.log("[executeCodeBatchAction] Batch execution completed", {
      completed: processedResults.length,
      accepted: processedResults.filter(r => r.status === "Accepted").length,
    })
    
    return { results: processedResults }
  } catch (error: any) {
    console.error("[executeCodeBatchAction] Batch execution error:", error)
    // Return error results for all inputs
    return {
      results: inputs.map(() => ({
        output: "",
        error: error.message || "Failed to execute code",
        compileError: "",
        status: "Error",
        statusId: 13,
        statusDescription: "Internal Error",
        time: null,
        memory: null,
        token: null,
      })),
    }
  }
}
