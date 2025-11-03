# Simple MCP Server (Python)

A beginner-friendly Model Context Protocol (MCP) server implementation in Python.

## Features

Same features as the TypeScript version:
- 🛠️ **Tools**: calculate, reverse_text, count_words, create_note
- 📚 **Resources**: config, stats, notes
- 📝 **Prompts**: summarize_text, explain_code

## Installation

```bash
# Install dependencies
pip install -r requirements.txt

# Or directly
pip install mcp
```

## Usage

### Run Locally

```bash
# Make it executable
chmod +x server.py

# Run the server
python server.py
```

### Connect to Claude Code

Add to your Claude Code config:

```json
{
  "mcpServers": {
    "simple-mcp-python": {
      "command": "python",
      "args": ["/absolute/path/to/simple-mcp-server-python/server.py"]
    }
  }
}
```

Or if you prefer using python3:

```json
{
  "mcpServers": {
    "simple-mcp-python": {
      "command": "python3",
      "args": ["/absolute/path/to/simple-mcp-server-python/server.py"]
    }
  }
}
```

## Project Structure

```
simple-mcp-server-python/
├── server.py           # Main server implementation
├── requirements.txt    # Python dependencies
└── README.md          # This file
```

## How It Works

The Python implementation uses decorators for cleaner code:

```python
# Define tools
@app.list_tools()
async def list_tools() -> list[Tool]:
    return [...]

@app.call_tool()
async def call_tool(name: str, arguments: Any) -> list[TextContent]:
    # Handle tool execution
    ...
```

## Development

### Adding a New Tool

1. Add to `list_tools()` function
2. Add handler in `call_tool()` function
3. Restart the server

### Debugging

The server logs to stderr:
```bash
python server.py 2> debug.log
```

## Learn More

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)

## License

MIT
