#!/usr/bin/env node
import { runAgent } from "./agent.js";
import readline from "readline";

// Setup readline
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "> ",
  terminal: true,
});

console.log("Agent Lee ready (CTRL+D to exit)");
rl.prompt();

rl.on("line", async (line) => {
  const input = line.trim();
  if (!input) return;

  try {
    console.log("Thinking...");
    const result = await runAgent(input);

    console.log("Response:");
    console.log(result);

    rl.prompt();
  } catch (err) {
    console.error("Error:", err.message);
  }
});

// This is the CTRL+D interrupt event
rl.on("close", () => {
  console.log("Bye human.");
  process.exit(0);
});
