# MCP Server - Complete Getting Started Guide

Welcome! This guide will teach you everything you need to know about implementing MCP (Model Context Protocol) servers.

## 📚 What You'll Find Here

1. **mcp-tutorial.md** - Comprehensive tutorial covering MCP concepts
2. **simple-mcp-server/** - Working TypeScript implementation
3. **simple-mcp-server-python/** - Working Python implementation
4. **test-mcp-server.js** - Testing tool for your MCP servers

## 🚀 Quick Start (5 minutes)

### Option A: TypeScript Server

```bash
# 1. Navigate to the TypeScript example
cd simple-mcp-server

# 2. Install dependencies
npm install

# 3. Build the server
npm run build

# 4. Test it!
cd ..
node test-mcp-server.js node simple-mcp-server/build/index.js
```

### Option B: Python Server

```bash
# 1. Navigate to the Python example
cd simple-mcp-server-python

# 2. Install dependencies
pip install -r requirements.txt

# 3. Test it!
cd ..
node test-mcp-server.js python simple-mcp-server-python/server.py
```

## 📖 Learning Path

### Step 1: Understand MCP Basics
Read **mcp-tutorial.md** to learn:
- What is MCP and why it exists
- The three main components: Tools, Resources, and Prompts
- How the JSON-RPC protocol works
- Best practices and security considerations

### Step 2: Study Working Code
Examine the example servers:
- **TypeScript**: `simple-mcp-server/src/index.ts`
- **Python**: `simple-mcp-server-python/server.py`

Both implementations demonstrate:
- ✅ 4 different tools (calculate, reverse_text, count_words, create_note)
- ✅ 3 types of resources (config, stats, notes)
- ✅ 2 prompt templates (summarize_text, explain_code)
- ✅ Error handling
- ✅ Input validation
- ✅ Proper logging

### Step 3: Test Your Understanding
Use the test client to interact with the servers:

```bash
# Run automated tests
node test-mcp-server.js node simple-mcp-server/build/index.js

# Or try interactive mode
node test-mcp-server.js node simple-mcp-server/build/index.js --interactive
```

### Step 4: Connect to Claude Code
Configure Claude Code to use your server:

**Linux/Mac**: Edit `~/.config/claude/claude_desktop_config.json`
**Windows**: Edit `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["/absolute/path/to/simple-mcp-server/build/index.js"]
    }
  }
}
```

Restart Claude Code and test:
- "Use the calculate tool to add 42 and 17"
- "Read the server configuration resource"
- "List all available tools"

## 🎯 What's in Each Example?

### TypeScript Server (`simple-mcp-server/`)

**Pros:**
- Strong typing with TypeScript
- Great IDE support
- Large ecosystem (npm)
- Official SDK with excellent documentation

**Tools:**
```typescript
- calculate: add, subtract, multiply, divide
- reverse_text: reverse any string
- count_words: count words and characters
- create_note: store notes in memory
```

**Resources:**
```typescript
- config://server: server configuration
- data://stats: server statistics
- note:///{id}: individual notes
```

**Prompts:**
```typescript
- summarize_text: generate summaries
- explain_code: explain code snippets
```

### Python Server (`simple-mcp-server-python/`)

**Pros:**
- Clean, readable Python code
- Great for data science workflows
- Simple async/await syntax
- Easy to integrate with Python libraries

**Features:** Same as TypeScript version!

## 🛠️ Customize Your Server

### Add a New Tool

**TypeScript:**
```typescript
// 1. Add to list
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // ... existing tools
      {
        name: "my_tool",
        description: "What it does",
        inputSchema: {
          type: "object",
          properties: {
            param: { type: "string" }
          },
          required: ["param"]
        }
      }
    ]
  };
});

// 2. Add handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "my_tool":
      // Your implementation
      return {
        content: [{ type: "text", text: "Result" }]
      };
  }
});
```

**Python:**
```python
@app.list_tools()
async def list_tools() -> list[Tool]:
    return [
        # ... existing tools
        Tool(
            name="my_tool",
            description="What it does",
            inputSchema={
                "type": "object",
                "properties": {
                    "param": {"type": "string"}
                },
                "required": ["param"]
            }
        )
    ]

@app.call_tool()
async def call_tool(name: str, arguments: Any) -> list[TextContent]:
    if name == "my_tool":
        # Your implementation
        return [TextContent(type="text", text="Result")]
```

## 🧪 Testing Your Server

### Manual Testing
```bash
# Run automated tests
node test-mcp-server.js node simple-mcp-server/build/index.js

# Interactive mode - send custom requests
node test-mcp-server.js node simple-mcp-server/build/index.js --interactive
```

### Test with Claude Code
Once connected, try these commands:

**Tools:**
```
- Use the calculate tool to multiply 7 and 8
- Reverse the text "Hello World"
- Count words in "The quick brown fox"
- Create a note with id "3", title "Test", and content "Testing"
```

**Resources:**
```
- Show me the server configuration
- Read the server statistics
- Show me note 1
```

**Prompts:**
```
- Use the explain_code prompt for this JavaScript: console.log("hi")
- Summarize this text in 2 sentences: [your text]
```

## 🔍 Debugging Tips

### Check Server Logs
Servers log to stderr. View them:

```bash
# Redirect stderr to a file
node simple-mcp-server/build/index.js 2> server.log

# Or in Claude Code's developer console
# View > Developer > Show Developer Tools
```

### Common Issues

**"Server not responding"**
- Check that the path in config is absolute (not relative)
- Verify the server builds/runs successfully standalone
- Check stderr logs for errors

**"Tool not found"**
- Ensure the tool name matches exactly
- Verify the tool is listed in ListToolsRequestSchema handler
- Check that the server restarted after changes

**"Invalid parameters"**
- Verify parameter types match the schema
- Check that all required parameters are provided
- Look for typos in parameter names

## 📚 Real-World Use Cases

### 1. Database Access
```typescript
// Tool: query_database
// Safely query your database with parameterized queries
```

### 2. API Integration
```python
# Tool: get_weather
# Wrap external APIs like weather services
```

### 3. File System Operations
```typescript
// Tool: read_file, write_file
// Provide controlled file access
```

### 4. Custom Business Logic
```python
# Tool: calculate_shipping
# Domain-specific calculations
```

### 5. Data Transformation
```typescript
// Tool: convert_format
// Transform between JSON, XML, CSV, etc.
```

## 🔐 Security Best Practices

1. **Validate all inputs** - Never trust user input
2. **Limit access** - Only expose safe operations
3. **Use allowlists** - Restrict file paths, URLs, etc.
4. **Handle errors** - Don't leak sensitive information
5. **Rate limit** - Prevent abuse
6. **Log operations** - Track what's being accessed
7. **Sanitize output** - Don't expose secrets or PII

Example validation:
```typescript
// BAD: Direct file access
readFile(args.path)

// GOOD: Validate path
const allowedDir = '/safe/directory';
const fullPath = path.resolve(allowedDir, args.path);
if (!fullPath.startsWith(allowedDir)) {
  throw new Error('Access denied');
}
readFile(fullPath);
```

## 📊 Performance Tips

1. **Keep tools fast** - Aim for <1s response time
2. **Use caching** - Cache frequently accessed data
3. **Async operations** - Use async/await properly
4. **Limit data size** - Don't return huge responses
5. **Connection pooling** - For database connections
6. **Lazy loading** - Load resources on demand

## 🎓 Next Steps

### Beginner
1. ✅ Run the example servers
2. ✅ Test them with the test client
3. ✅ Connect to Claude Code
4. ✅ Try all the tools and resources

### Intermediate
1. Add a new tool to an existing server
2. Create a resource that reads from a real file
3. Implement error handling for edge cases
4. Add input validation with detailed error messages

### Advanced
1. Build a server that integrates with an external API
2. Implement database access with proper connection pooling
3. Create a server with authentication/authorization
4. Publish your server for others to use
5. Add comprehensive logging and monitoring

## 📖 Additional Resources

- **MCP Documentation**: https://modelcontextprotocol.io/
- **MCP Specification**: https://spec.modelcontextprotocol.io/
- **TypeScript SDK**: https://github.com/modelcontextprotocol/typescript-sdk
- **Python SDK**: https://github.com/modelcontextprotocol/python-sdk
- **Example Servers**: https://github.com/modelcontextprotocol/servers
- **Community Discord**: Join the MCP community for help

## 🤝 Contributing

Found a bug or have an improvement? Contributions welcome!

## ❓ Troubleshooting

### Server won't start
```bash
# Check dependencies are installed
cd simple-mcp-server && npm install

# Build if TypeScript
npm run build

# Test standalone
node build/index.js
# Should log "MCP Server running on stdio" to stderr
```

### Claude Code doesn't see the server
1. Check config file location (OS-specific)
2. Use absolute paths (not ~/ or relative)
3. Restart Claude Code after config changes
4. Check Claude Code logs for errors

### Tools not working
1. Verify tool is in list_tools response
2. Check parameter names and types exactly match schema
3. Look at server stderr logs for errors
4. Test with test-mcp-server.js first

## 💡 Tips for Success

1. **Start simple** - Begin with one tool, get it working, then expand
2. **Test frequently** - Use test-mcp-server.js during development
3. **Read the logs** - stderr output is your friend
4. **Follow the examples** - The provided servers demonstrate best practices
5. **Ask for help** - The MCP community is friendly and helpful

## 🎉 You're Ready!

You now have everything you need to build MCP servers:
- ✅ Complete tutorial documentation
- ✅ Working TypeScript example
- ✅ Working Python example
- ✅ Testing tools
- ✅ Best practices guide

Start with the examples, experiment, and build something amazing! 🚀

---

**Questions?** Check the MCP documentation or community resources listed above.

**Happy coding!** 🎨
