# MCP Server Implementation Guide

## Overview
This guide teaches you how to implement a Model Context Protocol (MCP) server.

## Architecture

```
┌─────────────┐      MCP Protocol       ┌─────────────┐
│   Claude    │ ◄────────────────────► │ MCP Server  │
│  (Client)   │      JSON-RPC 2.0      │             │
└─────────────┘                         └─────────────┘
                                              │
                                              ▼
                                        ┌──────────┐
                                        │Resources │
                                        │ Prompts  │
                                        │  Tools   │
                                        └──────────┘
```

## Implementation Options

### 1. TypeScript/Node.js (Recommended)
- Use `@modelcontextprotocol/sdk` package
- Best for JavaScript/TypeScript developers
- Great ecosystem and tooling

### 2. Python
- Use `mcp` package
- Best for data science and ML workflows
- Simple and readable

### 3. Other Languages
- Implement JSON-RPC 2.0 protocol manually
- Follow MCP specification

## Quick Start: TypeScript MCP Server

### Step 1: Setup

```bash
# Create a new project
mkdir my-mcp-server
cd my-mcp-server
npm init -y

# Install dependencies
npm install @modelcontextprotocol/sdk
npm install -D typescript @types/node

# Initialize TypeScript
npx tsc --init
```

### Step 2: Create the Server

Create `src/index.ts`:

```typescript
#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Create server instance
const server = new Server(
  {
    name: "my-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      resources: {},
      tools: {},
      prompts: {},
    },
  }
);

// TOOLS: Functions the AI can call
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "calculate",
        description: "Perform basic arithmetic operations",
        inputSchema: {
          type: "object",
          properties: {
            operation: {
              type: "string",
              enum: ["add", "subtract", "multiply", "divide"],
              description: "The operation to perform",
            },
            a: {
              type: "number",
              description: "First number",
            },
            b: {
              type: "number",
              description: "Second number",
            },
          },
          required: ["operation", "a", "b"],
        },
      },
      {
        name: "get_weather",
        description: "Get current weather for a location",
        inputSchema: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description: "City name or coordinates",
            },
          },
          required: ["location"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "calculate": {
      const { operation, a, b } = args as {
        operation: string;
        a: number;
        b: number;
      };

      let result: number;
      switch (operation) {
        case "add":
          result = a + b;
          break;
        case "subtract":
          result = a - b;
          break;
        case "multiply":
          result = a * b;
          break;
        case "divide":
          if (b === 0) {
            throw new Error("Division by zero");
          }
          result = a / b;
          break;
        default:
          throw new Error(`Unknown operation: ${operation}`);
      }

      return {
        content: [
          {
            type: "text",
            text: `Result: ${result}`,
          },
        ],
      };
    }

    case "get_weather": {
      const { location } = args as { location: string };

      // In a real implementation, you'd call a weather API
      return {
        content: [
          {
            type: "text",
            text: `Weather in ${location}: Sunny, 72°F (simulated data)`,
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// RESOURCES: Data sources that can be read
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: "config://settings",
        name: "Application Settings",
        description: "Current application configuration",
        mimeType: "application/json",
      },
      {
        uri: "data://users/123",
        name: "User Profile",
        description: "User profile data",
        mimeType: "application/json",
      },
    ],
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  switch (uri) {
    case "config://settings":
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(
              {
                theme: "dark",
                language: "en",
                notifications: true,
              },
              null,
              2
            ),
          },
        ],
      };

    case "data://users/123":
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(
              {
                id: 123,
                name: "John Doe",
                email: "john@example.com",
              },
              null,
              2
            ),
          },
        ],
      };

    default:
      throw new Error(`Unknown resource: ${uri}`);
  }
});

// PROMPTS: Reusable prompt templates
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "code_review",
        description: "Review code for quality and best practices",
        arguments: [
          {
            name: "language",
            description: "Programming language",
            required: true,
          },
          {
            name: "code",
            description: "Code to review",
            required: true,
          },
        ],
      },
    ],
  };
});

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "code_review") {
    const language = args?.language as string;
    const code = args?.code as string;

    return {
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Please review this ${language} code for quality, best practices, and potential issues:\n\n\`\`\`${language}\n${code}\n\`\`\``,
          },
        },
      ],
    };
  }

  throw new Error(`Unknown prompt: ${name}`);
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
```

### Step 3: Configure package.json

```json
{
  "name": "my-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "my-mcp-server": "./build/index.js"
  },
  "scripts": {
    "build": "tsc",
    "prepare": "npm run build"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^0.5.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}
```

### Step 4: Build and Test

```bash
# Build the server
npm run build

# Make it executable
chmod +x build/index.js

# Test it (it will wait for stdin)
node build/index.js
```

## Python MCP Server

Create `server.py`:

```python
#!/usr/bin/env python3
import asyncio
import json
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import (
    Tool,
    TextContent,
    Resource,
    Prompt,
    PromptMessage,
)

# Create server instance
app = Server("my-mcp-server")

# Define tools
@app.list_tools()
async def list_tools() -> list[Tool]:
    return [
        Tool(
            name="calculate",
            description="Perform basic arithmetic operations",
            inputSchema={
                "type": "object",
                "properties": {
                    "operation": {
                        "type": "string",
                        "enum": ["add", "subtract", "multiply", "divide"],
                    },
                    "a": {"type": "number"},
                    "b": {"type": "number"},
                },
                "required": ["operation", "a", "b"],
            },
        )
    ]

@app.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    if name == "calculate":
        op = arguments["operation"]
        a = arguments["a"]
        b = arguments["b"]

        if op == "add":
            result = a + b
        elif op == "subtract":
            result = a - b
        elif op == "multiply":
            result = a * b
        elif op == "divide":
            if b == 0:
                raise ValueError("Division by zero")
            result = a / b
        else:
            raise ValueError(f"Unknown operation: {op}")

        return [TextContent(type="text", text=f"Result: {result}")]

    raise ValueError(f"Unknown tool: {name}")

# Define resources
@app.list_resources()
async def list_resources() -> list[Resource]:
    return [
        Resource(
            uri="config://settings",
            name="Application Settings",
            mimeType="application/json",
        )
    ]

@app.read_resource()
async def read_resource(uri: str) -> str:
    if uri == "config://settings":
        return json.dumps({
            "theme": "dark",
            "language": "en",
            "notifications": True
        }, indent=2)

    raise ValueError(f"Unknown resource: {uri}")

# Define prompts
@app.list_prompts()
async def list_prompts() -> list[Prompt]:
    return [
        Prompt(
            name="code_review",
            description="Review code for quality",
            arguments=[
                {"name": "language", "required": True},
                {"name": "code", "required": True},
            ],
        )
    ]

@app.get_prompt()
async def get_prompt(name: str, arguments: dict) -> list[PromptMessage]:
    if name == "code_review":
        lang = arguments["language"]
        code = arguments["code"]

        return [
            PromptMessage(
                role="user",
                content=TextContent(
                    type="text",
                    text=f"Review this {lang} code:\n\n```{lang}\n{code}\n```"
                ),
            )
        ]

    raise ValueError(f"Unknown prompt: {name}")

# Run server
async def main():
    async with stdio_server() as (read_stream, write_stream):
        await app.run(read_stream, write_stream, app.create_initialization_options())

if __name__ == "__main__":
    asyncio.run(main())
```

## Connecting to Claude Code

Add to your Claude Code config (`~/.config/claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "my-mcp-server": {
      "command": "node",
      "args": ["/path/to/my-mcp-server/build/index.js"]
    }
  }
}
```

Or for Python:

```json
{
  "mcpServers": {
    "my-mcp-server": {
      "command": "python",
      "args": ["/path/to/server.py"]
    }
  }
}
```

## Key Concepts

### 1. Transport Layer
MCP servers typically use **stdio** (standard input/output) for communication:
- Server reads JSON-RPC messages from stdin
- Server writes responses to stdout
- Errors/logs go to stderr

### 2. Request Handlers
Each capability (tools, resources, prompts) needs handlers:
- **List handler**: Returns available items
- **Execute handler**: Performs the action (call tool, read resource, get prompt)

### 3. JSON-RPC 2.0
MCP uses JSON-RPC 2.0 protocol:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

### 4. Schemas
Tool input schemas use JSON Schema to define parameters:
```typescript
inputSchema: {
  type: "object",
  properties: {
    param1: { type: "string", description: "..." },
    param2: { type: "number" }
  },
  required: ["param1"]
}
```

## Best Practices

1. **Error Handling**: Always handle errors gracefully and return meaningful messages
2. **Validation**: Validate all inputs before processing
3. **Documentation**: Provide clear descriptions for all tools, resources, and prompts
4. **Security**: Never expose sensitive data or allow dangerous operations
5. **Logging**: Use stderr for debug logs (don't pollute stdout)
6. **Performance**: Keep operations fast; avoid long-running tasks
7. **Idempotency**: Tools should be idempotent when possible

## Advanced Features

### Sampling
Servers can request Claude to generate text:
```typescript
import { SamplingRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// Request completion from Claude
const result = await server.request({
  method: "sampling/createMessage",
  params: {
    messages: [
      {
        role: "user",
        content: { type: "text", text: "Explain MCP" }
      }
    ],
    maxTokens: 100
  }
}, SamplingRequestSchema);
```

### Resource Templates
Dynamic resources with URI templates:
```typescript
{
  uriTemplate: "user://{id}",
  name: "User profile by ID",
  mimeType: "application/json"
}
```

### Progress Notifications
For long-running operations:
```typescript
server.notification({
  method: "notifications/progress",
  params: {
    progressToken: "task-123",
    progress: 50,
    total: 100
  }
});
```

## Testing Your Server

Create `test.js`:

```javascript
import { spawn } from 'child_process';

const server = spawn('node', ['build/index.js']);

// Send a request
const request = {
  jsonrpc: "2.0",
  id: 1,
  method: "tools/list",
  params: {}
};

server.stdin.write(JSON.stringify(request) + '\n');

server.stdout.on('data', (data) => {
  console.log('Response:', data.toString());
});

server.stderr.on('data', (data) => {
  console.error('Error:', data.toString());
});
```

## Common Use Cases

1. **Database Access**: Expose database queries as tools/resources
2. **API Integration**: Wrap external APIs as MCP tools
3. **File System**: Provide file reading/writing capabilities
4. **Custom Workflows**: Create domain-specific tools
5. **Data Transformation**: Process and transform data
6. **System Integration**: Interact with system services

## Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [Example Servers](https://github.com/modelcontextprotocol/servers)

## Next Steps

1. Start with a simple tool (like the calculator example)
2. Add error handling and validation
3. Test thoroughly with Claude Code
4. Add more complex tools based on your needs
5. Consider publishing your server for others to use
