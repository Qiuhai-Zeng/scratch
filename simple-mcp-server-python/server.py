#!/usr/bin/env python3
"""
Simple MCP Server Example (Python)

This server demonstrates:
- Tools: Functions that Claude can call
- Resources: Data that Claude can read
- Prompts: Pre-defined prompt templates
"""

import asyncio
import json
from datetime import datetime
from typing import Any

try:
    from mcp.server import Server
    from mcp.server.stdio import stdio_server
    from mcp.types import (
        Tool,
        TextContent,
        Resource,
        Prompt,
        PromptMessage,
        GetPromptResult,
        INVALID_PARAMS,
        INTERNAL_ERROR,
    )
except ImportError:
    print("ERROR: mcp package not installed. Install with: pip install mcp", flush=True)
    exit(1)

# In-memory notes database
notes_db = {
    "1": {"title": "Welcome", "content": "Welcome to MCP!", "created": "2025-01-01"},
    "2": {"title": "Todo", "content": "Learn about MCP servers", "created": "2025-01-02"},
}

# Create server instance
app = Server("simple-mcp-server-python")


# ========== TOOLS ==========

@app.list_tools()
async def list_tools() -> list[Tool]:
    """List available tools."""
    return [
        Tool(
            name="calculate",
            description="Perform basic arithmetic operations (add, subtract, multiply, divide)",
            inputSchema={
                "type": "object",
                "properties": {
                    "operation": {
                        "type": "string",
                        "enum": ["add", "subtract", "multiply", "divide"],
                        "description": "The arithmetic operation to perform",
                    },
                    "a": {"type": "number", "description": "First number"},
                    "b": {"type": "number", "description": "Second number"},
                },
                "required": ["operation", "a", "b"],
            },
        ),
        Tool(
            name="reverse_text",
            description="Reverse a string of text",
            inputSchema={
                "type": "object",
                "properties": {
                    "text": {"type": "string", "description": "The text to reverse"}
                },
                "required": ["text"],
            },
        ),
        Tool(
            name="count_words",
            description="Count words in a text string",
            inputSchema={
                "type": "object",
                "properties": {
                    "text": {
                        "type": "string",
                        "description": "The text to count words in",
                    }
                },
                "required": ["text"],
            },
        ),
        Tool(
            name="create_note",
            description="Create a new note in the database",
            inputSchema={
                "type": "object",
                "properties": {
                    "id": {"type": "string", "description": "Unique ID for the note"},
                    "title": {"type": "string", "description": "Note title"},
                    "content": {"type": "string", "description": "Note content"},
                },
                "required": ["id", "title", "content"],
            },
        ),
    ]


@app.call_tool()
async def call_tool(name: str, arguments: Any) -> list[TextContent]:
    """Handle tool calls."""
    try:
        if name == "calculate":
            operation = arguments["operation"]
            a = arguments["a"]
            b = arguments["b"]

            if operation == "add":
                result = a + b
            elif operation == "subtract":
                result = a - b
            elif operation == "multiply":
                result = a * b
            elif operation == "divide":
                if b == 0:
                    raise ValueError("Cannot divide by zero")
                result = a / b
            else:
                raise ValueError(f"Unknown operation: {operation}")

            return [TextContent(type="text", text=f"{a} {operation} {b} = {result}")]

        elif name == "reverse_text":
            text = arguments["text"]
            reversed_text = text[::-1]
            return [
                TextContent(
                    type="text", text=f"Original: {text}\nReversed: {reversed_text}"
                )
            ]

        elif name == "count_words":
            text = arguments["text"]
            words = text.strip().split()
            word_count = len([w for w in words if w])
            char_count = len(text)
            return [
                TextContent(
                    type="text",
                    text=f"Word count: {word_count}\nCharacter count: {char_count}",
                )
            ]

        elif name == "create_note":
            note_id = arguments["id"]
            title = arguments["title"]
            content = arguments["content"]

            if note_id in notes_db:
                raise ValueError(f"Note with ID {note_id} already exists")

            notes_db[note_id] = {
                "title": title,
                "content": content,
                "created": datetime.now().isoformat(),
            }

            return [
                TextContent(
                    type="text",
                    text=f"Successfully created note:\nID: {note_id}\nTitle: {title}\nContent: {content}",
                )
            ]

        else:
            raise ValueError(f"Unknown tool: {name}")

    except Exception as e:
        return [TextContent(type="text", text=f"Error: {str(e)}")]


# ========== RESOURCES ==========

@app.list_resources()
async def list_resources() -> list[Resource]:
    """List available resources."""
    resources = [
        Resource(
            uri="config://server",
            name="Server Configuration",
            description="Current server configuration and status",
            mimeType="application/json",
        ),
        Resource(
            uri="data://stats",
            name="Server Statistics",
            description="Server usage statistics",
            mimeType="application/json",
        ),
    ]

    # Add notes as resources
    for note_id, note in notes_db.items():
        resources.append(
            Resource(
                uri=f"note:///{note_id}",
                name=f"Note: {note['title']}",
                description=f"Note created on {note['created']}",
                mimeType="text/plain",
            )
        )

    return resources


@app.read_resource()
async def read_resource(uri: str) -> str:
    """Read resource content."""
    if uri == "config://server":
        config = {
            "serverName": "simple-mcp-server-python",
            "version": "1.0.0",
            "startTime": datetime.now().isoformat(),
            "capabilities": ["tools", "resources", "prompts"],
        }
        return json.dumps(config, indent=2)

    elif uri == "data://stats":
        stats = {
            "totalNotes": len(notes_db),
            "availableTools": 4,
            "availablePrompts": 2,
        }
        return json.dumps(stats, indent=2)

    elif uri.startswith("note:///"):
        note_id = uri.replace("note:///", "")
        if note_id not in notes_db:
            raise ValueError(f"Note not found: {note_id}")

        note = notes_db[note_id]
        return f"Title: {note['title']}\nCreated: {note['created']}\n\n{note['content']}"

    else:
        raise ValueError(f"Unknown resource: {uri}")


# ========== PROMPTS ==========

@app.list_prompts()
async def list_prompts() -> list[Prompt]:
    """List available prompts."""
    return [
        Prompt(
            name="summarize_text",
            description="Generate a concise summary of provided text",
            arguments=[
                {
                    "name": "text",
                    "description": "The text to summarize",
                    "required": True,
                },
                {
                    "name": "max_sentences",
                    "description": "Maximum number of sentences in summary",
                    "required": False,
                },
            ],
        ),
        Prompt(
            name="explain_code",
            description="Explain what a piece of code does",
            arguments=[
                {
                    "name": "code",
                    "description": "The code to explain",
                    "required": True,
                },
                {
                    "name": "language",
                    "description": "Programming language",
                    "required": True,
                },
            ],
        ),
    ]


@app.get_prompt()
async def get_prompt(name: str, arguments: dict[str, str] | None) -> GetPromptResult:
    """Get prompt content."""
    if name == "summarize_text":
        text = arguments.get("text", "") if arguments else ""
        max_sentences = arguments.get("max_sentences") if arguments else None

        constraint = f" in {max_sentences} sentences or less" if max_sentences else ""
        prompt_text = (
            f"Please provide a concise summary{constraint} of the following text:\n\n{text}"
        )

        return GetPromptResult(
            messages=[
                PromptMessage(
                    role="user",
                    content=TextContent(type="text", text=prompt_text),
                )
            ]
        )

    elif name == "explain_code":
        code = arguments.get("code", "") if arguments else ""
        language = arguments.get("language", "unknown") if arguments else "unknown"

        prompt_text = f"""Please explain what this {language} code does:

```{language}
{code}
```

Include:
1. High-level purpose
2. Key components and their roles
3. Any notable patterns or techniques used"""

        return GetPromptResult(
            messages=[
                PromptMessage(
                    role="user",
                    content=TextContent(type="text", text=prompt_text),
                )
            ]
        )

    else:
        raise ValueError(f"Unknown prompt: {name}")


# ========== MAIN ==========

async def main():
    """Run the MCP server."""
    import sys

    # Log to stderr (stdout is reserved for MCP protocol)
    print("Simple MCP Server (Python) running on stdio", file=sys.stderr, flush=True)
    print("Capabilities: tools, resources, prompts", file=sys.stderr, flush=True)

    async with stdio_server() as (read_stream, write_stream):
        await app.run(
            read_stream,
            write_stream,
            app.create_initialization_options(),
        )


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
    except Exception as e:
        print(f"Fatal error: {e}", flush=True)
        exit(1)
