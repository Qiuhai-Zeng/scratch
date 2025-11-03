# Simple MCP Server

A beginner-friendly Model Context Protocol (MCP) server implementation that demonstrates tools, resources, and prompts.

## Features

### 🛠️ Tools (Functions Claude can call)
- **calculate**: Perform arithmetic operations (add, subtract, multiply, divide)
- **reverse_text**: Reverse any string
- **count_words**: Count words and characters in text
- **create_note**: Create notes in an in-memory database

### 📚 Resources (Data Claude can read)
- **config://server**: Server configuration and status
- **data://stats**: Server statistics
- **note:///{id}**: Individual notes from the database

### 📝 Prompts (Reusable templates)
- **summarize_text**: Generate text summaries
- **explain_code**: Explain code snippets

## Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

## Usage

### Run Locally

```bash
# Build first
npm run build

# Run the server (it will wait for stdin)
node build/index.js
```

### Connect to Claude Code

Add to your Claude Code config file (`~/.config/claude/claude_desktop_config.json` on Linux/Mac or `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "simple-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/simple-mcp-server/build/index.js"]
    }
  }
}
```

Replace `/absolute/path/to` with the actual path to this project.

### Test with Claude

Once connected, try these commands in Claude Code:

1. **Use a tool:**
   ```
   Use the calculate tool to add 42 and 17
   ```

2. **Read a resource:**
   ```
   Read the server configuration resource
   ```

3. **Use a prompt:**
   ```
   Use the summarize_text prompt to summarize: "The Model Context Protocol..."
   ```

## Project Structure

```
simple-mcp-server/
├── src/
│   └── index.ts          # Main server implementation
├── build/                # Compiled JavaScript (generated)
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
└── README.md            # This file
```

## How It Works

### 1. Server Initialization
The server creates an instance with declared capabilities:

```typescript
const server = new Server(
  { name: "simple-mcp-server", version: "1.0.0" },
  { capabilities: { resources: {}, tools: {}, prompts: {} } }
);
```

### 2. Request Handlers
Each capability type has two handlers:

- **List handler**: Returns available items
  ```typescript
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: [...] };
  });
  ```

- **Execute handler**: Performs the action
  ```typescript
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    // Execute the tool and return results
  });
  ```

### 3. Communication
The server uses stdio (standard input/output):
- **stdin**: Receives JSON-RPC requests from Claude
- **stdout**: Sends JSON-RPC responses to Claude
- **stderr**: Logs (doesn't interfere with protocol)

## Development

### Watch mode
```bash
npm run watch
```

### Add a new tool

1. Add to `ListToolsRequestSchema` handler
2. Add case in `CallToolRequestSchema` handler
3. Rebuild: `npm run build`

### Add a new resource

1. Add to `ListResourcesRequestSchema` handler
2. Add case in `ReadResourceRequestSchema` handler
3. Rebuild: `npm run build`

## Debugging

The server logs to stderr, which you can see in the Claude Code developer console or by running:

```bash
node build/index.js 2> debug.log
```

## Learn More

- [MCP Documentation](https://modelcontextprotocol.io/)
- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## License

MIT
