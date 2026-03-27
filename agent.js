import ollama from "ollama";
import { exec } from "child_process";
import { promisify } from "util";

const MODEL = "qwen3.5:4b";
const MAX_STEPS = 10; // Maximum number of steps before giving up
const MAX_MESSAGES = 50; // Maximum messages to keep in memory

const execAsync = promisify(exec);

// Tools
const tools = {
  run_shell_command: async ({ command }) => {
    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: 30000,
        maxBuffer: 10 * 1024 * 1024, // 10MB
      });

      return {
        stdout,
        stderr,
        success: true,
      };
    } catch (err) {
      return {
        error: err.message,
        stdout: err.stdout || "",
        stderr: err.stderr || "",
        success: false,
      };
    }
  },
};

// Tool schema
const toolSchemas = [
  {
    type: "function",
    function: {
      name: "run_shell_command",
      description: "Execute a Linux shell command and return output",
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "Shell command to execute",
          },
        },
        required: ["command"],
      },
    },
  },
];

// Simple message memory (array)
let messages = [
  {
    role: "system",
    content: "You are an autonomous agent with memory.\nYou can use tools. Maintain context across turns.\nBe concise and effective.",
  },
];

// Trim message memory (simple sliding window)
function trimMessages() {
  if (messages.length > MAX_MESSAGES) {
    // keep system + last N messages
    messages = [messages[0], ...messages.slice(-MAX_MESSAGES)];
  }
}

// Argument parsing to cater for various model output
function parseArguments(raw) {
  if (typeof raw === "string") return JSON.parse(raw);
  if (typeof raw === "object" && raw !== null) return raw;
  throw new Error(`Unsupported argument type: ${typeof raw}`);
}

// Agent loop
export async function runAgent(userPrompt) {
  // Push the user prompt
  messages.push({ role: "user", content: userPrompt });

  // Stop looping after MAX_STEPS steps
  for (let step = 0; step < MAX_STEPS; step++) {
    // Call the LLM
    const response = await ollama.chat({
      model: MODEL,
      messages,
      tools: toolSchemas,
    });

    // Get response
    const message = response.message;

    // Append response to the message memory
    messages.push(message);

    // If response requests a tool call
    if (message.tool_calls) {
      // Loop through all tool calls
      for (const toolCall of message.tool_calls) {
        const fnName = toolCall.function.name;

        let args = {};
        let toolResult;

        try {
          args = parseArguments(toolCall.function.arguments);

          if (!tools[fnName]) {
            toolResult = { error: `Unknown tool: ${fnName}` };
          } else {
            // Execute tool (by function name) with args
            toolResult = await tools[fnName](args);
          }
        } catch (err) {
          toolResult = { error: err.message };
        }

        console.log(`[tool call] ${fnName}`, args);
        console.log(`[tool result]`, toolResult);

        // Append tool result to message memory
        messages.push({
          role: "tool",
          name: fnName,
          content: JSON.stringify(toolResult),
        });
      }

      // Done calling tools, loop to send respones back to LLM
      continue;
    }

    // Trim message memory only after all tool executions to prevent losing context
    trimMessages();
    return message.content;
  }

  return "Max iterations reached without final answer. Aborted.";
}
