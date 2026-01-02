/* LeetCodeAdvanced.jsx */
import React, { useState, useEffect, useContext } from "react";
import Editor from "@monaco-editor/react";
import axios from "axios";
import { MyContext } from "../MyContext";
import spinner from "../components/spinner.svg";
import {   useNavigate } from 'react-router-dom';
import Results from "./Results";
navigator
import loader from '../assets/images/laoder.jpg';

export default function LeetCodeAdvanced() {
  // UI state
  const [leftTab, setLeftTab] = useState("Description");
  const [rightTab, setRightTab] = useState("Code");
  const navigate = useNavigate();
  // Editor & runner state
  
  const [language, setLanguage] = useState("python");
  const [theme, setTheme] = useState("vs-dark");
  const [fontSize, setFontSize] = useState(14);
  const [code, setCode] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingProblem, setLoadingProblem] = useState(true);
  const [error, setError] = useState(null);
  const {Islog, socket, roomId, Winner, points, setWinner, setPoints} = useContext(MyContext);
  
 
  const [problem, setProblem] = useState({
    title: "",
    difficulty: "",
    statement: "",
    inputFormat: "",
    outputFormat: "",
    constraints: "",
    examples: []
  });
  
  // Testcases state
  const [testcases, setTestcases] = useState([]);

  // Fetch problem on component mount
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        console.log("Fetching problem...");
        const res = await axios.post("http://localhost:5000/problem", { 
          problemId: 6
        });
        
        console.log("Server response:", res.data);
        
        if (res.status === 200) {
          // DEBUG: Check what's in the response
          console.log("Full response data:", res.data);
          console.log("res.data.pro:", res.data.pro);
          
          // Try different possible response structures
          const problemData = res.data.pro || 
                             res.data.problem || 
                             res.data.data || 
                             res.data;
          
          console.log("Extracted problemData:", problemData);
          
          if (problemData) {
            // Set problem with default values if some are missing
            setProblem({
              title: problemData.title || "Two Sum",
              difficulty: problemData.difficulty || "Easy",
              statement: problemData.statement || "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
              inputFormat: problemData.inputFormat || "An integer array nums and an integer target.",
              outputFormat: problemData.outputFormat || "Two integers representing indices.",
              constraints: problemData.constraints || "1 ≤ nums.length ≤ 100000, -10000 ≤ nums[i] ≤ 10000, -10000 ≤ target ≤ 10000",
              examples: problemData.examples || problemData.testCases || []
            });
            
            // Create testcases from examples
            if (problemData.testCases && problemData.testCases.length > 0) {
              const newTestcases = problemData.testCases.map((ex, index) => ({
                id: index + 1,
                input: ex.input || `nums = [${ex.nums || [2,7,11,15]}], target = ${ex.target || 9}`,
                expected: ex.output || ex.expected || "[0,1]",
                result: null
              }));
              setTestcases(newTestcases);
            } else {
              // Default testcases for Two Sum
              setTestcases([
                { id: 1, input: "nums = [2,7,11,15], target = 9", expected: "[0,1]", result: null },
                { id: 2, input: "nums = [3,2,4], target = 6", expected: "[1,2]", result: null },
                { id: 3, input: "nums = [3,3], target = 6", expected: "[0,1]", result: null }
              ]);
            }
            
            // Set initial code based on problem
            setCode(getStarterCode("python", problemData.title));
          } else {
            console.error("No problem data found in response");
            setError("No problem data received from server");
          }
          
          setLoadingProblem(false);
        } else {
          setError(`Server error: ${res.status}`);
          setLoadingProblem(false);
        }
      } catch (err) {
        console.error("Error fetching problem:", err);
        setError(`Failed to load problem: ${err.message}`);
        setLoadingProblem(false);
      }
      console.log(testcases);
    };
    
    fetchProblem();
  }, []);

  // Update code when language changes
  useEffect(() => {
    if (problem.title) {
      setCode(getStarterCode(language, problem.title));
    }
  }, [language, problem.title]);

  // Language mapping
  const languageMap = {
    python: "python",
    javascript: "javascript",
    cpp: "cpp",
    java: "java",
  };

  // Get starter code based on problem title
  const getStarterCode = (lang, problemTitle = "Two Sum") => {
    if (problemTitle === "Two Sum") {
      return getTwoSumStarterCode(lang);
    }
    return getDefaultStarterCode(lang);
  };

  // Run code with custom input
  const runCode = async (inputToUse = null) => {
  console.log("🔹 runCode() triggered");

  if (!code || code.trim() === "") {
    console.log("❗ Code area empty!");
    alert("Code area is empty!");
    return;
  }

  console.log("🔹 Code detected:", code);
  console.log("🔹 Language:", language);
  console.log("🔹 Input to use:", inputToUse ?? customInput);

  setLoading(true);
  setOutput("⏳ Running...");

  try {
    const payload = {
      code,
      language,
      input: inputToUse ?? customInput,
    };

    console.log("📤 Sending payload to backend:", payload);

    const res = await axios.post(
      "http://localhost:5000/compile",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    console.log("📥 Response received:", res);

    if (!res) {
      console.log("❗ No response object!");
      setOutput("❌ No response from server.");
      return;
    }

    if (res.data?.error) {
      console.log("❌ Backend error:", res.data.error);
      setOutput(`❌ Error:\n${res.data.error}`);
    } else {
      console.log("✅ Backend output:", res.data.output);
      setOutput(res.data?.output ?? "No output returned.");
    }

  } catch (err) {
    console.error("🚫 Axios error object:", err);

    const backendError =
      err?.response?.data?.error ??
      err?.response?.data ??
      err?.message ??
      "Unknown error";

    console.log("❗ Extracted backend error:", backendError);

    setOutput(
      `🚫 Request failed:\n${backendError}\n\n` +
      `⚠️ Make sure your backend is running on port 5000.`
    );
  } finally {
    console.log("🔚 runCode() finished.");
    setLoading(false);
    setRightTab("Output");
  }
};


  // Run all testcases
 const runAllTestcases = async () => {
  if (!code || code.trim() === "") {
    alert("Please write code first!");
    return;
  }

  setLoading(true);

  const updated = [...testcases];
  let count = 0;

  for (let i = 0; i < updated.length; i++) {
    try {
      const payload = {
        code,
        language,
        input: updated[i].input
      };

      const res = await axios.post(
        "http://localhost:5000/compile",
        payload
      );

      const out = res.data?.output?.toString().trim() ?? "";

      const expected = updated[i].expected.replace(/\s+/g, "");
      const actual = out.replace(/\s+/g, "");

      if (actual === expected) {
        updated[i].result = "Passed";
        count++;
      } else {
        updated[i].result = `Failed (got: "${out}")`;
      }
    } catch (err) {
      updated[i].result = `Error: ${err.message}`;
    }
  }

  // update score for opponent
  socket.emit("update_score", {
    roomId,
    score: count
  });
   

  // notify server only if all testcases passed
  if (count === updated.length) {
    socket.emit("time_up", { roomId });
  }

  setTestcases(updated);
  setRightTab("Testcase");
  setLoading(false);
};


  // Reset code to starter
  const resetCode = () => {
    setCode(getStarterCode(language, problem.title));
  };
  const [time, setTime] = useState(9);
  const [sec, setSec] = useState(60);

  useEffect(() => {
  if (time === 0 && sec === 0) {
    alert("Time Up, wait for the result");
    return;
  }

  const timer = setInterval(() => {
    setSec(prevSec => {
      if (prevSec === 0) {
        setTime(prevTime => prevTime - 1);
        return 59;
      }
      return prevSec - 1;
    });
  }, 1000);

  return () => clearInterval(timer);
}, [time, sec]);

if (time === 0 && sec === 0) {
  socket.emit("time_up", { roomId });
}
useEffect(() => {
  socket.on("match_result", ({ winner, scores }) => {
    if (winner === "DRAW") {
      alert("🤝 Match Draw!");
    } else if (winner === socket.id) {
      setWinner(true);
      alert("🎉 You Won the Match!");
    } else {
      alert(`🏆 Winner is ${winner}`);
    }
    navigate("/results", {state: {won: winner === socket.id, scores}});
    console.log("Final Scores:", scores);
    setPoints(scores);
  });

  
}, []);


 
  return (
         
    <div className="min-h-screen bg-gray-100 text-gray-900">
      {/* Header */}
      {loading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <img
              src={loader}
              alt="loading"
              className="w-16 h-16"
            />
          </div>
        )}

     
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {loadingProblem ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-2"></div>
                <span>Loading problem...</span>
              </div>
            ) : error ? (
              <div className="text-red-600">Error: {error}</div>
            ) : (
              <>
                <h1 className="text-xl font-semibold">{problem.title}</h1>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  problem.difficulty === "Easy" ? "bg-green-100 text-green-800" :
                  problem.difficulty === "Medium" ? "bg-yellow-100 text-yellow-800" :
                  "bg-red-100 text-red-800"
                }`}>
                  {problem.difficulty}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div>
              {time > 4?<span className="font-bold">{time}:{sec}</span>:<span className="text-red-500 font-bold ">{time}:{sec}</span>}
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="border px-2 py-1 rounded bg-white"
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
            </select>

            <button
              onClick={() => runCode(customInput)}
              disabled={loading || loadingProblem}
              className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Running..." : "Run"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-12 gap-6">
        {/* Left Column - Problem Description */}
        <aside className="col-span-5 bg-white rounded-lg shadow-sm p-5 overflow-auto max-h-[74vh]">
          {loadingProblem ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-2">Loading problem details...</span>
            </div>
          ) : error ? (
            <div className="text-red-600 p-4 border rounded bg-red-50">
              <p className="font-semibold">Error loading problem</p>
              <p className="mt-2">{error}</p>
              <p className="mt-2 text-sm">Check if backend server is running on port 5000</p>
            </div>
          ) : (
            <>
              <div className="flex gap-4 border-b pb-3 mb-4">
                {["Description", "Editorial"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setLeftTab(t)}
                    className={`pb-2 text-sm ${
                      leftTab === t ? "border-b-2 border-blue-500 font-semibold" : "text-gray-600"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {leftTab === "Description" && (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold">Problem Statement</h2>
                  <p className="text-gray-700">{problem.statement}</p>

                  <div>
                    <h3 className="font-medium mt-3">Input Format</h3>
                    <p className="text-gray-700">{problem.inputFormat}</p>
                  </div>

                  <div>
                    <h3 className="font-medium mt-3">Output Format</h3>
                    <p className="text-gray-700">{problem.outputFormat}</p>
                  </div>

                  <div>
                    <h3 className="font-medium mt-3">Constraints</h3>
                    <p className="text-gray-700">{problem.constraints}</p>
                  </div>

                  <div>
                    <h3 className="font-medium mt-3">Examples</h3>
                    <div className="space-y-3 mt-2">
                      {(problem.examples.length > 0 ? problem.examples : [
                        { 
                          input: "nums = [2,7,11,15], target = 9", 
                          output: "[0,1]", 
                          explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]." 
                        },
                        { 
                          input: "nums = [3,2,4], target = 6", 
                          output: "[1,2]", 
                          explanation: "nums[1] + nums[2] == 6" 
                        }
                      ]).map((ex, i) => (
                        <div key={i} className="bg-gray-50 border rounded p-3">
                          <div>
                            <span className="font-semibold">Input:</span>{" "}
                            <code className="bg-white rounded px-1 border">{ex.input}</code>
                          </div>
                          <div className="mt-1">
                            <span className="font-semibold">Output:</span>{" "}
                            <code className="bg-white rounded px-1 border">{ex.output}</code>
                          </div>
                          {ex.explanation && (
                            <div className="text-sm text-gray-600 mt-2">
                              <span className="font-semibold">Explanation:</span> {ex.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {leftTab === "Editorial" && (
                <div>
                  <h3 className="font-medium">Approach</h3>
                  <p className="mt-2 text-gray-700">
                    Use a hash map to store numbers we've seen along with their indices. 
                    For each number, calculate its complement (target - num). 
                    If the complement exists in the hash map, return the indices.
                  </p>
                  
                  <h4 className="font-medium mt-4">Complexity Analysis</h4>
                  <ul className="list-disc pl-5 mt-2 text-gray-700">
                    <li><strong>Time Complexity:</strong> O(n) - We traverse the list once</li>
                    <li><strong>Space Complexity:</strong> O(n) - Worst case we store all elements in hash map</li>
                  </ul>
                  
                  <pre className="bg-gray-900 text-white rounded p-3 mt-3 text-sm overflow-auto">
{`// Python Solution
def twoSum(nums, target):
    hashmap = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hashmap:
            return [hashmap[complement], i]
        hashmap[num] = i
    return []`}
                  </pre>
                </div>
              )}
            </>
          )}
        </aside>

        {/* Right Column - Editor & Tabs */}
        <main className="col-span-7 flex flex-col bg-white rounded-lg shadow-sm overflow-hidden">
          {/* Right Tabs Header */}
          <div className="flex items-center justify-between px-4 py-2 border-b">
            <div className="flex gap-4">
              {["Code", "Output", "Testcase"].map((t) => (
                <button
                  key={t}
                  onClick={() => setRightTab(t)}
                  className={`text-sm pb-2 ${rightTab === t ? "border-b-2 border-blue-500 font-semibold" : "text-gray-600"}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={resetCode} 
                className="border px-3 py-1 rounded text-sm hover:bg-gray-50"
                disabled={loadingProblem}
              >
                Reset Code
              </button>
            </div>
          </div>

          {/* Editor area */}
          {rightTab === "Code" && (
            <div className="flex-1">
              <Editor
                height="56vh"
                language={languageMap[language]}
                value={code}
                onChange={(v) => setCode(v || "")}
                theme={theme}
                options={{
                  fontSize,
                  minimap: { enabled: false },
                  automaticLayout: true,
                }}
              />
            </div>
          )}

          {/* Output tab */}
          {rightTab === "Output" && (
            <div className="p-4 h-[56vh] overflow-auto">
              <h3 className="font-medium">Output</h3>
              <pre className="bg-gray-900 text-gray-100 rounded p-3 mt-3 min-h-[320px] whitespace-pre-wrap font-mono">
                {output || "Output will appear here after running code."}
              </pre>
            </div>
          )}

          {/* Testcase tab */}
          {rightTab === "Testcase" && (
            <div className="p-4 h-[56vh] overflow-auto">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">Testcases</h3>
                <button 
                  onClick={runAllTestcases} 
                  className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                  disabled={loadingProblem}
                >
                  Run All Testcases
                </button>
              </div>

              <div className="space-y-3">
                {testcases.map((tc) => (
                  <div key={tc.id} className="border rounded p-3 bg-gray-50 hover:bg-gray-100">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="text-sm">
                          <span className="font-semibold">Input:</span>{" "}
                          <code className="bg-white px-2 py-1 rounded border">{tc.input}</code>
                        </div>
                        <div className="text-sm mt-2">
                          <span className="font-semibold">Expected:</span>{" "}
                          <code className="bg-white px-2 py-1 rounded border">{tc.expected}</code>
                        </div>
                      </div>
                      <div className="w-48">
                        <div className="text-sm">
                          <span className="font-semibold">Result:</span>{" "}
                          <span className={`ml-1 font-medium ${
                            tc.result?.startsWith("Passed") ? "text-green-600" :
                            tc.result?.startsWith("Failed") ? "text-red-600" :
                            tc.result?.startsWith("Error") ? "text-orange-600" :
                            "text-gray-600"
                          }`}>
                            {tc.result ?? "Not run yet"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom section */}
          <div className="border-t px-4 py-3 bg-gray-50">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-6">
                <label className="text-sm font-medium">Custom Input</label>
                <textarea
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder='e.g. nums = [2,7,11,15], target = 9'
                  className="w-full mt-2 p-2 border rounded h-24 bg-white font-mono text-sm"
                />
              </div>

              <div className="col-span-6">
                <label className="text-sm font-medium">Quick Controls</label>
                <div className="flex gap-2 mt-2">
                  <button 
                    onClick={() => runCode(customInput)} 
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-60 flex-1"
                    disabled={loading || loadingProblem}
                  >
                    {loading ? "Running..." : "Run Code"}
                  </button>
                  <button 
                    onClick={runAllTestcases} 
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-60 flex-1"
                    disabled={loadingProblem}
                  >
                    Run All Tests
                  </button>
                </div>

                <div className="mt-3">
                  <label className="text-sm font-medium">Output</label>
                  <pre className="bg-gray-900 text-gray-100 rounded p-3 mt-2 min-h-[64px] whitespace-pre-wrap overflow-auto font-mono text-sm">
                    {output || "No output yet. Run your code to see output here."}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/* Two Sum starter code */
function getTwoSumStarterCode(lang) {
  switch(lang) {
    case 'python':
      return `def twoSum(nums, target):
    """
    :type nums: List[int]
    :type target: int
    :rtype: List[int]
    """
    hashmap = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hashmap:
            return [hashmap[complement], i]
        hashmap[num] = i
    return []`;
    
    case 'javascript':
      return `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
    const map = new Map();
    
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        
        map.set(nums[i], i);
    }
    
    return [];
};`;
    
    case 'java':
      return `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            
            map.put(nums[i], i);
        }
        
        return new int[0];
    }
}`;
    
    case 'cpp':
      return `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> hashmap;
        
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            
            if (hashmap.find(complement) != hashmap.end()) {
                return {hashmap[complement], i};
            }
            
            hashmap[nums[i]] = i;
        }
        
        return {};
    }
};`;
    
    default:
      return `// Two Sum Solution\n// Write your solution here`;
  }
}

/* Default starter code (fallback) */
function getDefaultStarterCode(lang) {
   return '# code here'
}