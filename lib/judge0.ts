const JUDGE0_API_URL = "https://judge0-ce.p.rapidapi.com"
const JUDGE0_API_KEY = process.env.NEXT_PUBLIC_JUDGE0_API_KEY || "demo"

// Language ID mapping for Judge0
const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63,
  typescript: 74,
  python: 71,
  java: 62,
  cpp: 54,
  csharp: 51,
  go: 60,
  rust: 73,
}

export async function executeCode(
  code: string,
  language: string,
  input = "",
): Promise<{ output: string; error: string; status: string }> {
  try {
    const languageId = LANGUAGE_IDS[language] || 63 // Default to JavaScript

    // Submit code for execution
    const submitResponse = await fetch(`${JUDGE0_API_URL}/submissions?base64_encoded=false&wait=false`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-RapidAPI-Key": JUDGE0_API_KEY,
        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
      },
      body: JSON.stringify({
        language_id: languageId,
        source_code: code,
        stdin: input,
      }),
    })

    if (!submitResponse.ok) {
      throw new Error("Failed to submit code")
    }

    const submission = await submitResponse.json()
    const token = submission.token

    // Poll for results
    let result = null
    let attempts = 0
    const maxAttempts = 30

    while (attempts < maxAttempts) {
      const resultResponse = await fetch(`${JUDGE0_API_URL}/submissions/${token}?base64_encoded=false`, {
        headers: {
          "X-RapidAPI-Key": JUDGE0_API_KEY,
          "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
        },
      })

      if (!resultResponse.ok) {
        throw new Error("Failed to fetch results")
      }

      result = await resultResponse.json()

      // Status 1 = In Queue, 2 = Processing
      if (result.status.id > 2) {
        break
      }

      await new Promise((resolve) => setTimeout(resolve, 500))
      attempts++
    }

    const output = result.stdout || ""
    const error = result.stderr || result.compile_output || ""
    const statusId = result.status.id

    // Status codes: 3 = Accepted, 4 = Wrong Answer, 5 = Time Limit, 6 = Compilation Error
    const status =
      statusId === 3 ? "Accepted" : statusId === 4 ? "Wrong Answer" : statusId === 5 ? "Time Limit" : "Error"

    return {
      output: output.trim(),
      error: error.trim(),
      status,
    }
  } catch (error) {
    console.error("Judge0 execution error:", error)
    return {
      output: "",
      error: "Failed to execute code. Please try again.",
      status: "Error",
    }
  }
}
