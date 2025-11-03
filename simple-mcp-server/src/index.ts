#!/usr/bin/env node

/**
 * Simple MCP Server Example
 *
 * This server demonstrates:
 * - Tools: Functions that Claude can call (calculator, text utilities)
 * - Resources: Data that Claude can read (notes, config)
 * - Prompts: Pre-defined prompt templates
 */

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

// In-memory data store for demo purposes
const notesDatabase: { [id: string]: { title: string; content: string; created: string } } = {
  "1": { title: "Welcome", content: "Welcome to MCP!", created: "2025-01-01" },
  "2": { title: "Todo", content: "Learn about MCP servers", created: "2025-01-02" },
};

// Create the MCP server
const server = new Server(
  {
    name: "simple-mcp-server",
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

/**
 * TOOLS SECTION
 * Tools are functions that Claude can call to perform actions
 */

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "calculate",
        description: "Perform basic arithmetic operations (add, subtract, multiply, divide)",
        inputSchema: {
          type: "object",
          properties: {
            operation: {
              type: "string",
              enum: ["add", "subtract", "multiply", "divide"],
              description: "The arithmetic operation to perform",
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
        name: "reverse_text",
        description: "Reverse a string of text",
        inputSchema: {
          type: "object",
          properties: {
            text: {
              type: "string",
              description: "The text to reverse",
            },
          },
          required: ["text"],
        },
      },
      {
        name: "count_words",
        description: "Count words in a text string",
        inputSchema: {
          type: "object",
          properties: {
            text: {
              type: "string",
              description: "The text to count words in",
            },
          },
          required: ["text"],
        },
      },
      {
        name: "create_note",
        description: "Create a new note in the database",
        inputSchema: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "Unique ID for the note",
            },
            title: {
              type: "string",
              description: "Note title",
            },
            content: {
              type: "string",
              description: "Note content",
            },
          },
          required: ["id", "title", "content"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "calculate": {
        const { operation, a, b } = args as {
          operation: "add" | "subtract" | "multiply" | "divide";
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
              throw new Error("Cannot divide by zero");
            }
            result = a / b;
            break;
        }

        return {
          content: [
            {
              type: "text",
              text: `${a} ${operation} ${b} = ${result}`,
            },
          ],
        };
      }

      case "reverse_text": {
        const { text } = args as { text: string };
        const reversed = text.split("").reverse().join("");

        return {
          content: [
            {
              type: "text",
              text: `Original: ${text}\nReversed: ${reversed}`,
            },
          ],
        };
      }

      case "count_words": {
        const { text } = args as { text: string };
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        const wordCount = words.length;

        return {
          content: [
            {
              type: "text",
              text: `Word count: ${wordCount}\nCharacter count: ${text.length}`,
            },
          ],
        };
      }

      case "create_note": {
        const { id, title, content } = args as {
          id: string;
          title: string;
          content: string;
        };

        if (notesDatabase[id]) {
          throw new Error(`Note with ID ${id} already exists`);
        }

        notesDatabase[id] = {
          title,
          content,
          created: new Date().toISOString(),
        };

        return {
          content: [
            {
              type: "text",
              text: `Successfully created note:\nID: ${id}\nTitle: ${title}\nContent: ${content}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * RESOURCES SECTION
 * Resources are data sources that Claude can read
 */

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  // Generate resource list dynamically from notes database
  const noteResources = Object.keys(notesDatabase).map((id) => ({
    uri: `note:///${id}`,
    name: `Note: ${notesDatabase[id].title}`,
    description: `Note created on ${notesDatabase[id].created}`,
    mimeType: "text/plain",
  }));

  return {
    resources: [
      {
        uri: "config://server",
        name: "Server Configuration",
        description: "Current server configuration and status",
        mimeType: "application/json",
      },
      {
        uri: "data://stats",
        name: "Server Statistics",
        description: "Server usage statistics",
        mimeType: "application/json",
      },
      ...noteResources,
    ],
  };
});

// Read resource content
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  switch (true) {
    case uri === "config://server":
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(
              {
                serverName: "simple-mcp-server",
                version: "1.0.0",
                startTime: new Date().toISOString(),
                capabilities: ["tools", "resources", "prompts"],
              },
              null,
              2
            ),
          },
        ],
      };

    case uri === "data://stats":
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(
              {
                totalNotes: Object.keys(notesDatabase).length,
                availableTools: 4,
                availablePrompts: 2,
              },
              null,
              2
            ),
          },
        ],
      };

    case uri.startsWith("note:///"):
      const noteId = uri.replace("note:///", "");
      const note = notesDatabase[noteId];

      if (!note) {
        throw new Error(`Note not found: ${noteId}`);
      }

      return {
        contents: [
          {
            uri,
            mimeType: "text/plain",
            text: `Title: ${note.title}\nCreated: ${note.created}\n\n${note.content}`,
          },
        ],
      };

    default:
      throw new Error(`Unknown resource: ${uri}`);
  }
});

/**
 * PROMPTS SECTION
 * Prompts are reusable prompt templates
 */

// List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "summarize_text",
        description: "Generate a concise summary of provided text",
        arguments: [
          {
            name: "text",
            description: "The text to summarize",
            required: true,
          },
          {
            name: "max_sentences",
            description: "Maximum number of sentences in summary",
            required: false,
          },
        ],
      },
      {
        name: "explain_code",
        description: "Explain what a piece of code does",
        arguments: [
          {
            name: "code",
            description: "The code to explain",
            required: true,
          },
          {
            name: "language",
            description: "Programming language",
            required: true,
          },
        ],
      },
    ],
  };
});

// Get prompt content
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "summarize_text": {
      const text = args?.text as string;
      const maxSentences = args?.max_sentences as number | undefined;

      const constraint = maxSentences
        ? ` in ${maxSentences} sentences or less`
        : "";

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please provide a concise summary${constraint} of the following text:\n\n${text}`,
            },
          },
        ],
      };
    }

    case "explain_code": {
      const code = args?.code as string;
      const language = args?.language as string;

      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please explain what this ${language} code does:\n\n\`\`\`${language}\n${code}\n\`\`\`\n\nInclude:\n1. High-level purpose\n2. Key components and their roles\n3. Any notable patterns or techniques used`,
            },
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown prompt: ${name}`);
  }
});

/**
 * SERVER STARTUP
 */

async function main() {
  // Create stdio transport for communication
  const transport = new StdioServerTransport();

  // Connect server to transport
  await server.connect(transport);

  // Log to stderr (stdout is reserved for MCP protocol)
  console.error("Simple MCP Server running on stdio");
  console.error("Capabilities: tools, resources, prompts");
}

// Start the server
main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
