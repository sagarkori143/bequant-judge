const fs = require("fs")
const path = require("path")

const PROBLEM_SPECS = {
  0: {
    functionName: "countUniqueCharacters",
    params: [{ name: "s", type: "string" }],
    returnType: "int",
  },
  1: {
    functionName: "twoSum",
    params: [
      { name: "nums", type: "intArray" },
      { name: "target", type: "int" },
    ],
    returnType: "intArray",
  },
  2: {
    functionName: "addTwoNumbers",
    params: [
      { name: "l1", type: "intArray" },
      { name: "l2", type: "intArray" },
    ],
    returnType: "intArray",
  },
  3: {
    functionName: "lengthOfLongestSubstring",
    params: [{ name: "s", type: "string" }],
    returnType: "int",
  },
  4: {
    functionName: "findMedianSortedArrays",
    params: [
      { name: "nums1", type: "intArray" },
      { name: "nums2", type: "intArray" },
    ],
    returnType: "double",
  },
  5: {
    functionName: "longestPalindrome",
    params: [{ name: "s", type: "string" }],
    returnType: "string",
  },
  6: {
    functionName: "convert",
    params: [
      { name: "s", type: "string" },
      { name: "numRows", type: "int" },
    ],
    returnType: "string",
  },
  7: {
    functionName: "reverse",
    params: [{ name: "x", type: "int" }],
    returnType: "int",
  },
  8: {
    functionName: "myAtoi",
    params: [{ name: "s", type: "string" }],
    returnType: "int",
  },
  9: {
    functionName: "isPalindrome",
    params: [{ name: "x", type: "int" }],
    returnType: "boolean",
  },
  10: {
    functionName: "isMatch",
    params: [
      { name: "s", type: "string" },
      { name: "p", type: "string" },
    ],
    returnType: "boolean",
  },
  11: {
    functionName: "maxArea",
    params: [{ name: "height", type: "intArray" }],
    returnType: "int",
  },
  12: {
    functionName: "intToRoman",
    params: [{ name: "num", type: "int" }],
    returnType: "string",
  },
  13: {
    functionName: "romanToInt",
    params: [{ name: "s", type: "string" }],
    returnType: "int",
  },
  14: {
    functionName: "longestCommonPrefix",
    params: [{ name: "strs", type: "stringArray" }],
    returnType: "string",
  },
  15: {
    functionName: "threeSum",
    params: [{ name: "nums", type: "intArray" }],
    returnType: "intMatrix",
  },
  16: {
    functionName: "threeSumClosest",
    params: [
      { name: "nums", type: "intArray" },
      { name: "target", type: "int" },
    ],
    returnType: "int",
  },
  17: {
    functionName: "letterCombinations",
    params: [{ name: "digits", type: "string" }],
    returnType: "stringArray",
  },
  18: {
    functionName: "fourSum",
    params: [
      { name: "nums", type: "intArray" },
      { name: "target", type: "int" },
    ],
    returnType: "intMatrix",
  },
  19: {
    functionName: "removeNthFromEnd",
    params: [
      { name: "head", type: "intArray" },
      { name: "n", type: "int" },
    ],
    returnType: "intArray",
  },
  20: {
    functionName: "isValid",
    params: [{ name: "s", type: "string" }],
    returnType: "boolean",
  },
  21: {
    functionName: "mergeTwoLists",
    params: [
      { name: "list1", type: "intArray" },
      { name: "list2", type: "intArray" },
    ],
    returnType: "intArray",
  },
  22: {
    functionName: "generateParenthesis",
    params: [{ name: "n", type: "int" }],
    returnType: "stringArray",
  },
  23: {
    functionName: "mergeKLists",
    params: [{ name: "lists", type: "intMatrix" }],
    returnType: "intArray",
  },
  24: {
    functionName: "swapPairs",
    params: [{ name: "head", type: "intArray" }],
    returnType: "intArray",
  },
  25: {
    functionName: "reverseKGroup",
    params: [
      { name: "head", type: "intArray" },
      { name: "k", type: "int" },
    ],
    returnType: "intArray",
  },
  26: {
    functionName: "removeDuplicates",
    params: [{ name: "nums", type: "intArray" }],
    returnType: "int",
  },
  27: {
    functionName: "removeElement",
    params: [
      { name: "nums", type: "intArray" },
      { name: "val", type: "int" },
    ],
    returnType: "int",
  },
  28: {
    functionName: "strStr",
    params: [
      { name: "haystack", type: "string" },
      { name: "needle", type: "string" },
    ],
    returnType: "int",
  },
  29: {
    functionName: "divide",
    params: [
      { name: "dividend", type: "int" },
      { name: "divisor", type: "int" },
    ],
    returnType: "int",
  },
  30: {
    functionName: "findSubstring",
    params: [
      { name: "s", type: "string" },
      { name: "words", type: "stringArray" },
    ],
    returnType: "intArray",
  },
}

const cppTypeMap = {
  int: "int",
  double: "double",
  string: "string",
  boolean: "bool",
  intArray: "vector<int>",
  stringArray: "vector<string>",
  intMatrix: "vector<vector<int>>",
}

const cppParamTypeMap = {
  int: "int",
  double: "double",
  string: "const string&",
  boolean: "bool",
  intArray: "const vector<int>&",
  stringArray: "const vector<string>&",
  intMatrix: "const vector<vector<int>>&",
}

const cppDefaultReturn = {
  int: "0",
  double: "0.0",
  string: "\"\"",
  boolean: "false",
  intArray: "{}",
  stringArray: "{}",
  intMatrix: "{}",
}

const pythonTypeMap = {
  int: "int",
  double: "float",
  string: "str",
  boolean: "bool",
  intArray: "List[int]",
  stringArray: "List[str]",
  intMatrix: "List[List[int]]",
}

const pythonDefaultExpression = {
  int: "0",
  double: "0.0",
  string: "\"\"",
  boolean: "False",
  intArray: "[]",
  stringArray: "[]",
  intMatrix: "[]",
}

const jsDefaultReturn = {
  int: "0",
  double: "0",
  string: "\"\"",
  boolean: "false",
  intArray: "[]",
  stringArray: "[]",
  intMatrix: "[]",
}

const javaParamTypeMap = {
  int: "int",
  double: "double",
  string: "String",
  boolean: "boolean",
  intArray: "int[]",
  stringArray: "List<String>",
  intMatrix: "List<List<Integer>>",
}

const javaReturnTypeMap = {
  int: "int",
  double: "double",
  string: "String",
  boolean: "boolean",
  intArray: "int[]",
  stringArray: "List<String>",
  intMatrix: "List<List<Integer>>",
}

const javaDefaultReturn = {
  int: "0",
  double: "0.0",
  string: "\"\"",
  boolean: "false",
  intArray: "new int[]{}",
  stringArray: "new ArrayList<>()",
  intMatrix: "new ArrayList<>()",
}

function generateCppTemplate(spec) {
  const paramList = spec.params
    .map((param) => `${cppParamTypeMap[param.type]} ${param.name}`)
    .join(", ")

  const callArgs = spec.params.map((param) => param.name).join(", ")

  const parsingCode = spec.params
    .map((param) => generateCppParsing(param))
    .join("\n\n")

  const outputCode = generateCppOutput(spec.returnType)

  return String.raw`#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <iomanip>
#include <cctype>

using namespace std;

string trim(const string& s) {
    size_t start = 0;
    while (start < s.size() && isspace(static_cast<unsigned char>(s[start]))) {
        start++;
    }
    size_t end = s.size();
    while (end > start && isspace(static_cast<unsigned char>(s[end - 1]))) {
        end--;
    }
    return s.substr(start, end - start);
}

string extractValue(const string& line, const string& key) {
    const string pattern = key + " = ";
    size_t pos = line.find(pattern);
    if (pos == string::npos) {
        return "";
    }
    pos += pattern.size();
    string value;
    int bracketDepth = 0;
    bool inString = false;
    for (size_t i = pos; i < line.size(); ++i) {
        char c = line[i];
        if (!inString) {
            if (c == '"' && (i == pos || line[i - 1] != '\\')) {
                inString = true;
            } else if (c == '[') {
                bracketDepth++;
            } else if (c == ']') {
                bracketDepth--;
            } else if (c == ',' && bracketDepth == 0) {
                break;
            }
        } else if (c == '"' && line[i - 1] != '\\') {
            inString = false;
        }
        value.push_back(c);
        if (!inString && bracketDepth < 0) {
            break;
        }
    }
    return trim(value);
}

string parseString(const string& value) {
    string trimmed = trim(value);
    if (trimmed.size() >= 2 && trimmed.front() == '"' && trimmed.back() == '"') {
        string result;
        for (size_t i = 1; i + 1 < trimmed.size(); ++i) {
            char c = trimmed[i];
            if (c == '\\' && i + 1 < trimmed.size() - 1) {
                char next = trimmed[i + 1];
                if (next == '"' || next == '\\') {
                    result.push_back(next);
                    ++i;
                    continue;
                }
            }
            result.push_back(c);
        }
        return result;
    }
    return trimmed;
}

vector<int> parseIntArray(const string& value) {
    vector<int> result;
    string trimmed = trim(value);
    if (trimmed.size() < 2) {
        return result;
    }
    string content = trimmed.substr(1, trimmed.size() - 2);
    stringstream ss(content);
    string token;
    while (getline(ss, token, ',')) {
        token = trim(token);
        if (!token.empty()) {
            result.push_back(stoi(token));
        }
    }
    return result;
}

vector<string> parseStringArray(const string& value) {
    vector<string> result;
    string trimmed = trim(value);
    if (trimmed.size() < 2) {
        return result;
    }
    string content = trimmed.substr(1, trimmed.size() - 2);
    string current;
    bool inString = false;
    for (size_t i = 0; i < content.size(); ++i) {
        char c = content[i];
        if (!inString) {
            if (c == '"') {
                inString = true;
                current.clear();
            }
        } else {
            if (c == '"' && content[i - 1] != '\\') {
                result.push_back(current);
                inString = false;
            } else {
                if (c == '\\' && i + 1 < content.size()) {
                    char next = content[i + 1];
                    if (next == '\"' || next == '\\') {
                        current.push_back(next);
                        ++i;
                        continue;
                    }
                }
                current.push_back(c);
            }
        }
    }
    return result;
}

vector<vector<int>> parseIntMatrix(const string& value) {
    vector<vector<int>> result;
    string trimmed = trim(value);
    if (trimmed.size() < 2) {
        return result;
    }
    string content = trimmed.substr(1, trimmed.size() - 2);
    int depth = 0;
    string current;
    for (size_t i = 0; i < content.size(); ++i) {
        char c = content[i];
        if (c == '[') {
            depth++;
        } else if (c == ']') {
            depth--;
        }
        current.push_back(c);
        if (depth == 0 && !current.empty()) {
            result.push_back(parseIntArray(current));
            current.clear();
            while (i + 1 < content.size() && (content[i + 1] == ',' || isspace(static_cast<unsigned char>(content[i + 1])))) {
                ++i;
            }
        }
    }
    return result;
}

void printIntArray(const vector<int>& arr) {
    cout << "[";
    for (size_t i = 0; i < arr.size(); ++i) {
        cout << arr[i];
        if (i + 1 < arr.size()) {
            cout << ",";
        }
    }
    cout << "]";
}

void printStringArray(const vector<string>& arr) {
    cout << "[";
    for (size_t i = 0; i < arr.size(); ++i) {
        cout << "\"" << arr[i] << "\"";
        if (i + 1 < arr.size()) {
            cout << ",";
        }
    }
    cout << "]";
}

void printIntMatrix(const vector<vector<int>>& matrix) {
    cout << "[";
    for (size_t i = 0; i < matrix.size(); ++i) {
        printIntArray(matrix[i]);
        if (i + 1 < matrix.size()) {
            cout << ",";
        }
    }
    cout << "]";
}

class Solution {
public:
    ${cppTypeMap[spec.returnType]} ${spec.functionName}(${paramList}) {
        // Write your solution here
        return ${cppDefaultReturn[spec.returnType]};
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string inputLine;
    if (!getline(cin, inputLine)) {
        return 0;
    }

${parsingCode}

    Solution solution;
    auto result = solution.${spec.functionName}(${callArgs});

${outputCode}

    return 0;
}`
}

function generateCppParsing(param) {
  const valueVar = `${param.name}Value`
  const lines = [`    string ${valueVar} = extractValue(inputLine, "${param.name}");`]

  switch (param.type) {
    case "int":
      lines.push(`    int ${param.name} = ${valueVar}.empty() ? 0 : stoi(${valueVar});`)
      break
    case "double":
      lines.push(`    double ${param.name} = ${valueVar}.empty() ? 0.0 : stod(${valueVar});`)
      break
    case "boolean":
      lines.push(
        `    bool ${param.name} = (${valueVar} == "true" || ${valueVar} == "True" || ${valueVar} == "1");`,
      )
      break
    case "string":
      lines.push(`    string ${param.name} = parseString(${valueVar});`)
      break
    case "intArray":
      lines.push(`    vector<int> ${param.name} = parseIntArray(${valueVar});`)
      break
    case "stringArray":
      lines.push(`    vector<string> ${param.name} = parseStringArray(${valueVar});`)
      break
    case "intMatrix":
      lines.push(`    vector<vector<int>> ${param.name} = parseIntMatrix(${valueVar});`)
      break
    default:
      lines.push(`    // TODO: parse ${param.name}`)
  }

  return lines.join("\n")
}

function generateCppOutput(returnType) {
  switch (returnType) {
    case "int":
      return "    cout << result << '\n';"
    case "double":
      return "    cout << fixed << setprecision(5) << result << '\n';"
    case "string":
      return "    cout << \"\\\"\" << result << \"\\\"\" << '\n';"
    case "boolean":
      return "    cout << (result ? \"true\" : \"false\") << '\n';"
    case "intArray":
      return "    printIntArray(result);\n    cout << '\n';"
    case "stringArray":
      return "    printStringArray(result);\n    cout << '\n';"
    case "intMatrix":
      return "    printIntMatrix(result);\n    cout << '\n';"
    default:
      return "    // TODO: handle output"
  }
}

function generatePythonTemplate(spec) {
  const typeHintsNeeded = spec.params.some((p) => p.type.includes("Array") || p.type === "intMatrix") ||
    ["intArray", "stringArray", "intMatrix"].includes(spec.returnType)

  const imports = typeHintsNeeded ? "from typing import List\n" : ""

  const paramList = spec.params
    .map((param) => {
      const hint = pythonTypeMap[param.type]
      return hint ? `${param.name}: ${hint}` : param.name
    })
    .join(", ")

  const returnHint = pythonTypeMap[spec.returnType]
  const returnAnnotation = returnHint ? ` -> ${returnHint}` : ""

  const callArgs = spec.params.map((param) => param.name).join(", ")

  const parsingCode = spec.params.map((param) => generatePythonParsing(param)).join("\n")

  const outputCode = generatePythonOutput(spec.returnType)
  const defaultExpr = pythonDefaultExpression[spec.returnType] || "None"
  const defaultLine = "        return " + defaultExpr

  return String.raw`${imports || ""}
class Solution:
    def ${spec.functionName}(self, ${paramList})${returnAnnotation}:
        """Write your solution here"""
${defaultLine}


if __name__ == "__main__":
    import json
    import sys
    import re

    solution = Solution()
    line = sys.stdin.readline().strip()
    if not line:
        sys.exit(0)

    parts = re.split(r',\s*(?=\w+\s*=)', line)
    values = {}
    for part in parts:
        if '=' not in part:
            continue
        name, value = part.split('=', 1)
        name = name.strip()
        value = value.strip()
        if not value:
            values[name] = None
            continue
        try:
            if value[0] in '["{' or value in ('true', 'false'):
                values[name] = json.loads(value)
            else:
                values[name] = int(value)
        except Exception:
            values[name] = value.strip('"')

${parsingCode}

    result = solution.${spec.functionName}(${callArgs})

${outputCode}`
}

function generatePythonParsing(param) {
  const source = `    ${param.name}Value = values.get("${param.name}")`
  switch (param.type) {
    case "int":
      return `${source}\n    ${param.name} = int(${param.name}Value) if ${param.name}Value is not None else 0`
    case "double":
      return `${source}\n    ${param.name} = float(${param.name}Value) if ${param.name}Value is not None else 0.0`
    case "boolean":
      return `${source}\n    ${param.name} = bool(${param.name}Value)`
    case "string":
      return `${source}\n    ${param.name} = str(${param.name}Value) if ${param.name}Value is not None else ""`
    case "intArray":
      return `${source}\n    ${param.name} = list(map(int, ${param.name}Value)) if ${param.name}Value is not None else []`
    case "stringArray":
      return `${source}\n    ${param.name} = list(map(str, ${param.name}Value)) if ${param.name}Value is not None else []`
    case "intMatrix":
      return `${source}\n    ${param.name} = [list(map(int, row)) for row in ${param.name}Value] if ${param.name}Value is not None else []`
    default:
      return `${source}`
  }
}

function generatePythonOutput(returnType) {
  switch (returnType) {
    case "int":
      return "    print(result)"
    case "double":
      return "    print(f\"{result:.5f}\")"
    case "string":
      return "    print(json.dumps(result))"
    case "boolean":
      return "    print(str(result).lower())"
    case "intArray":
    case "stringArray":
    case "intMatrix":
      return "    print(json.dumps(result))"
    default:
      return "    print(result)"
  }
}

function generateJavaScriptTemplate(spec) {
  const methodParams = spec.params.map((param) => param.name).join(", ")
  const defaultReturn = jsDefaultReturn[spec.returnType]
  const callArgs = spec.params.map((param) => param.name).join(", ")

  const parsingCode = spec.params.map((param) => generateJsParsing(param)).join("\n")

  const outputCode = generateJsOutput(spec.returnType)

  return String.raw`class Solution {
    ${spec.functionName}(${methodParams}) {
        // Write your solution here
        return ${defaultReturn};
    }
}

const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

rl.on('line', (inputLine) => {
    const solution = new Solution();
    const parts = inputLine.trim().length === 0 ? [] : inputLine.split(/,\s*(?=\w+\s*=)/);
    const values = {};
    for (const part of parts) {
        const [name, value] = part.split('=', 1).map((s) => s.trim());
        if (!value) {
            values[name] = null;
            continue;
        }
        if (value[0] === '[' || value[0] === '{' || value[0] === '"') {
            values[name] = JSON.parse(value);
        } else if (value === 'true' || value === 'false') {
            values[name] = value === 'true';
        } else {
            const num = Number(value);
            values[name] = Number.isNaN(num) ? value : num;
        }
    }

${parsingCode}

    const result = solution.${spec.functionName}(${callArgs});

${outputCode}

    rl.close();
});`
}

function generateJsParsing(param) {
  const value = `values['${param.name}']`
  switch (param.type) {
    case "int":
      return `    const ${param.name} = Number(${value} ?? 0);`
    case "double":
      return `    const ${param.name} = Number(${value} ?? 0);`
    case "boolean":
      return `    const ${param.name} = Boolean(${value});`
    case "string":
      return `    const ${param.name} = ${value} != null ? String(${value}) : "";`
    case "intArray":
      return `    const ${param.name} = Array.isArray(${value}) ? ${value}.map(Number) : [];`
    case "stringArray":
      return `    const ${param.name} = Array.isArray(${value}) ? ${value}.map(String) : [];`
    case "intMatrix":
      return `    const ${param.name} = Array.isArray(${value}) ? ${value}.map(row => Array.isArray(row) ? row.map(Number) : []) : [];`
    default:
      return `    const ${param.name} = ${value};`
  }
}

function generateJsOutput(returnType) {
  switch (returnType) {
    case "int":
      return "    console.log(result);"
    case "double":
      return "    console.log(result.toFixed(5));"
    case "string":
      return "    console.log(JSON.stringify(result));"
    case "boolean":
      return "    console.log(result ? 'true' : 'false');"
    case "intArray":
    case "stringArray":
    case "intMatrix":
      return "    console.log(JSON.stringify(result));"
    default:
      return "    console.log(result);"
  }
}

function generateJavaTemplate(spec) {
  const paramList = spec.params
    .map((param) => `${javaParamTypeMap[param.type]} ${param.name}`)
    .join(", ")

  const callArgs = spec.params.map((param) => param.name).join(", ")

  const parsingCode = spec.params.map((param) => generateJavaParsing(param)).join("\n")

  const outputCode = generateJavaOutput(spec.returnType)

  const returnType = javaReturnTypeMap[spec.returnType]
  const defaultReturn = javaDefaultReturn[spec.returnType]

  const imports = new Set(["java.util.*"])

  const importLines = Array.from(imports)
    .sort()
    .map((imp) => `import ${imp};`)
    .join("\n")

  return String.raw`${importLines}

class Solution {
    public ${returnType} ${spec.functionName}(${paramList}) {
        // Write your solution here
        return ${defaultReturn};
    }
}

public class Main {
    private static String trim(String s) {
        int start = 0;
        while (start < s.length() && Character.isWhitespace(s.charAt(start))) {
            start++;
        }
        int end = s.length();
        while (end > start && Character.isWhitespace(s.charAt(end - 1))) {
            end--;
        }
        return s.substring(start, end);
    }

    private static String extractValue(String line, String key) {
        String pattern = key + " = ";
        int pos = line.indexOf(pattern);
        if (pos == -1) {
            return "";
        }
        pos += pattern.length();
        StringBuilder value = new StringBuilder();
        int bracketDepth = 0;
        boolean inString = false;
        for (int i = pos; i < line.length(); i++) {
            char c = line.charAt(i);
            if (!inString) {
                if (c == '\"' && (i == pos || line.charAt(i - 1) != '\\')) {
                    inString = true;
                } else if (c == '[') {
                    bracketDepth++;
                } else if (c == ']') {
                    bracketDepth--;
                } else if (c == ',' && bracketDepth == 0) {
                    break;
                }
            } else if (c == '\"' && line.charAt(i - 1) != '\\') {
                inString = false;
            }
            value.append(c);
        }
        return trim(value.toString());
    }

    private static String parseString(String value) {
        String trimmed = trim(value);
        if (trimmed.length() >= 2 && trimmed.charAt(0) == '\"' && trimmed.charAt(trimmed.length() - 1) == '\"') {
            StringBuilder result = new StringBuilder();
            for (int i = 1; i < trimmed.length() - 1; i++) {
                char c = trimmed.charAt(i);
                if (c == '\\' && i + 1 < trimmed.length() - 1) {
                    char next = trimmed.charAt(i + 1);
                    if (next == '\"' || next == '\\') {
                        result.append(next);
                        i++;
                        continue;
                    }
                }
                result.append(c);
            }
            return result.toString();
        }
        return trimmed;
    }

    private static int[] parseIntArray(String value) {
        String trimmed = trim(value);
        if (trimmed.length() < 2) {
            return new int[]{};
        }
        String content = trimmed.substring(1, trimmed.length() - 1).trim();
        if (content.isEmpty()) {
            return new int[]{};
        }
        String[] parts = content.split(",");
        int[] result = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            String part = parts[i].trim();
            if (!part.isEmpty()) {
                result[i] = Integer.parseInt(part);
            }
        }
        return result;
    }

    private static List<String> parseStringArray(String value) {
        List<String> result = new ArrayList<>();
        String trimmed = trim(value);
        if (trimmed.length() < 2) {
            return result;
        }
        String content = trimmed.substring(1, trimmed.length() - 1);
        StringBuilder current = new StringBuilder();
        boolean inString = false;
        for (int i = 0; i < content.length(); i++) {
            char c = content.charAt(i);
            if (!inString) {
                if (c == '\"') {
                    inString = true;
                    current.setLength(0);
                }
            } else {
                if (c == '\"' && content.charAt(i - 1) != '\\') {
                    result.add(current.toString());
                    inString = false;
                } else {
                    if (c == '\\' && i + 1 < content.length()) {
                        char next = content.charAt(i + 1);
                        if (next == '\"' || next == '\\') {
                            current.append(next);
                            i++;
                            continue;
                        }
                    }
                    current.append(c);
                }
            }
        }
        return result;
    }

    private static List<List<Integer>> parseIntMatrix(String value) {
        List<List<Integer>> result = new ArrayList<>();
        String trimmed = trim(value);
        if (trimmed.length() < 2) {
            return result;
        }
        String content = trimmed.substring(1, trimmed.length() - 1);
        int depth = 0;
        StringBuilder current = new StringBuilder();
        for (int i = 0; i < content.length(); i++) {
            char c = content.charAt(i);
            if (c == '[') {
                depth++;
            } else if (c == ']') {
                depth--;
            }
            current.append(c);
            if (depth == 0 && current.length() > 0) {
                int[] parsed = parseIntArray(current.toString());
                List<Integer> row = new ArrayList<>();
                for (int val : parsed) {
                    row.add(val);
                }
                result.add(row);
                current.setLength(0);
                while (i + 1 < content.length() && (content.charAt(i + 1) == ',' || Character.isWhitespace(content.charAt(i + 1)))) {
                    i++;
                }
            }
        }
        return result;
    }

    private static void printIntArray(int[] arr) {
        System.out.print("[");
        for (int i = 0; i < arr.length; i++) {
            System.out.print(arr[i]);
            if (i + 1 < arr.length) {
                System.out.print(",");
            }
        }
        System.out.println("]");
    }

    private static void printStringArray(List<String> arr) {
        System.out.print("[");
        for (int i = 0; i < arr.size(); i++) {
            System.out.print("\"" + arr.get(i) + "\"");
            if (i + 1 < arr.size()) {
                System.out.print(",");
            }
        }
        System.out.println("]");
    }

    private static void printIntMatrix(List<List<Integer>> matrix) {
        System.out.print("[");
        for (int i = 0; i < matrix.size(); i++) {
            List<Integer> row = matrix.get(i);
            System.out.print("[");
            for (int j = 0; j < row.size(); j++) {
                System.out.print(row.get(j));
                if (j + 1 < row.size()) {
                    System.out.print(",");
                }
            }
            System.out.print("]");
            if (i + 1 < matrix.size()) {
                System.out.print(",");
            }
        }
        System.out.println("]");
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String inputLine = scanner.hasNextLine() ? scanner.nextLine() : "";

${parsingCode}

        Solution solution = new Solution();
        ${returnType} result = solution.${spec.functionName}(${callArgs});

${outputCode}
        scanner.close();
    }
}`
}

function generateJavaParsing(param) {
  const valueVar = `${param.name}Value`
  const lines = [`        String ${valueVar} = extractValue(inputLine, "${param.name}");`]
  switch (param.type) {
    case "int":
      lines.push(`        int ${param.name} = ${valueVar}.isEmpty() ? 0 : Integer.parseInt(${valueVar});`)
      break
    case "double":
      lines.push(`        double ${param.name} = ${valueVar}.isEmpty() ? 0.0 : Double.parseDouble(${valueVar});`)
      break
    case "boolean":
      lines.push(`        boolean ${param.name} = ${valueVar}.equalsIgnoreCase("true") || ${valueVar}.equals("1");`)
      break
    case "string":
      lines.push(`        String ${param.name} = parseString(${valueVar});`)
      break
    case "intArray":
      lines.push(`        int[] ${param.name} = parseIntArray(${valueVar});`)
      break
    case "stringArray":
      lines.push(`        List<String> ${param.name} = parseStringArray(${valueVar});`)
      break
    case "intMatrix":
      lines.push(`        List<List<Integer>> ${param.name} = parseIntMatrix(${valueVar});`)
      break
    default:
      lines.push(`        // TODO: parse ${param.name}`)
  }
  return lines.join("\n")
}

function generateJavaOutput(returnType) {
  switch (returnType) {
    case "int":
      return "        System.out.println(result);"
    case "double":
      return "        System.out.printf(\"%.5f\\n\", result);"
    case "string":
      return "        System.out.println(\"\\\"\" + result + \"\\\"\");"
    case "boolean":
      return "        System.out.println(result ? \"true\" : \"false\");"
    case "intArray":
      return "        printIntArray(result);"
    case "stringArray":
      return "        printStringArray(result);"
    case "intMatrix":
      return "        printIntMatrix(result);"
    default:
      return "        System.out.println(result);"
  }
}

function updateProblemTemplates() {
  const problemsDir = path.join(__dirname, "..", "data", "problems")
  const files = fs
    .readdirSync(problemsDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => Number(file.replace(/\.json$/, "")))
    .sort((a, b) => a - b)

  for (const id of files) {
    const spec = PROBLEM_SPECS[id]
    if (!spec) {
      console.warn(`No specification for problem ${id}, skipping`)
      continue
    }

    const filePath = path.join(problemsDir, `${id}.json`)
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"))

    data.templates = {
      cpp: generateCppTemplate(spec),
      python: generatePythonTemplate(spec),
      javascript: generateJavaScriptTemplate(spec),
      java: generateJavaTemplate(spec),
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8")
    console.log(`Updated templates for problem ${id}`)
  }
}

module.exports = {
  PROBLEM_SPECS,
  updateProblemTemplates,
}

if (require.main === module) {
  updateProblemTemplates()
}
