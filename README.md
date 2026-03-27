# Simple AI Agent

This repository is part of my [YouTube video](https://youtu.be/0tWVzyJJfuk) on AI Agents.

It implements a simple autonomous AI agent that can be interacted with via a command-line interface or through WhatsApp. The agent uses the Ollama library to connect to a local Large Language Model, and it has the ability to execute shell commands.

## Features

-   **Autonomous Operation:** The agent can perform a series of steps to achieve a goal.
-   **Tool Usage:** Currently supports executing shell commands.
-   **Extensible:** Easily add new tools and capabilities.
-   **Dual Interfaces:** Interact via a command-line interface (CLI) or WhatsApp.
-   **Memory:** Maintains a history of the conversation to keep context.

## Requirements

-   [Node.js](https://nodejs.org/) (v18 or higher recommended)
-   [Ollama](https://ollama.com/) with a running model (e.g., `qwen3.5:4b`)

## Installation

1.  **Clone the repository:**
    ```sh
    git clone <url>
    cd <directory>
    ```

2.  **Install the dependencies:**
    ```sh
    npm install
    ```

3.  **Ensure Ollama is running** and has a model downloaded. For example, to pull the `qwen3.5:4b` model:
    ```sh
    ollama pull qwen3.5:4b
    ```


## Usage

You can run the agent in two modes:

### 1. Command-Line Interface (CLI)

This mode allows you to interact with the agent directly in your terminal.

To start the agent in CLI mode, run:

```sh
node main.js
```

You will see a `>` prompt where you can type your requests to the agent.

### 2. WhatsApp Interface

This mode connects the agent to a WhatsApp account. It will respond to messages from numbers in the `ALLOW_LIST`.

To start the agent in WhatsApp mode, run:

```sh
node whatsapp.js
```

On the first run, a QR code will be displayed in the terminal. Scan this QR code with your WhatsApp mobile app to log in. Once connected, the agent will listen for incoming messages.

Your WhatsApp credentials will be saved to `.wwebjs_auth/` folder. It will be used on subsequent runs.

## Configuration

### WhatsApp Interface

To use the WhatsApp interface, you need to configure the `ALLOW_LIST` in `whatsapp.js`.

1.  Open the `whatsapp.js` file.
2.  Add the phone numbers you want to allow in the `ALLOW_LIST` array. The format for each number should be `[number]@c.us`.

    ```javascript
    // whatsapp.js
    const ALLOW_LIST = ["1234567890@c.us", "9876543210@c.us"]; // Add your allowed numbers here
    ```

## Project Structure

-   `agent.js`: Contains the core logic for the AI agent, including its memory, tools, and the main agent loop (`runAgent` function).
-   `main.js`: The entry point for the command-line interface. It reads input from stdin and passes it to the agent.
-   `whatsapp.js`: The entry point for the WhatsApp interface. It uses the `whatsapp-web.js` library to connect to WhatsApp and handle incoming messages.
-   `package.json`: Defines the project's dependencies and scripts.
-   `README.md`: This file.
