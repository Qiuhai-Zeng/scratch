# MCP Server Implementation Tutorial

A complete, hands-on guide to implementing Model Context Protocol (MCP) servers.

## 📦 What's Included

```
scratch/
├── MCP-GETTING-STARTED.md          ⭐ START HERE - Complete guide
├── mcp-tutorial.md                 📚 In-depth tutorial
├── test-mcp-server.js              🧪 Testing tool
├── simple-mcp-server/              💻 TypeScript implementation
│   ├── src/index.ts
│   ├── package.json
│   └── README.md
└── simple-mcp-server-python/       🐍 Python implementation
    ├── server.py
    ├── requirements.txt
    └── README.md
```

## 🚀 Quick Start (Choose Your Path)

### TypeScript
```bash
cd simple-mcp-server
npm install && npm run build
cd ..
node test-mcp-server.js node simple-mcp-server/build/index.js
```

### Python
```bash
cd simple-mcp-server-python
pip install -r requirements.txt
cd ..
node test-mcp-server.js python simple-mcp-server-python/server.py
```

## 🎯 What You'll Learn

### 1. Core Concepts
- **Tools**: Functions Claude can call (like APIs)
- **Resources**: Data Claude can read (like files or databases)
- **Prompts**: Reusable prompt templates

### 2. Practical Examples
Both implementations include:
- ✅ Calculator tool (arithmetic operations)
- ✅ Text utilities (reverse, word count)
- ✅ Note management (create, read notes)
- ✅ Configuration resources
- ✅ Prompt templates for summarization and code explanation

### 3. Best Practices
- Error handling and validation
- Security considerations
- Performance optimization
- Testing strategies
- Debugging techniques

## 📖 Learning Path

1. **Read**: `MCP-GETTING-STARTED.md` (5 min)
2. **Study**: Choose TypeScript or Python example (10 min)
3. **Test**: Run the server with test client (5 min)
4. **Connect**: Add to Claude Code config (5 min)
5. **Experiment**: Modify and extend the examples (∞)

## 🎨 Example Output

When you run the test client, you'll see:
```
=== Test 1: List Tools ===
→ Request: { "method": "tools/list", ... }
← Response: {
    "tools": [
      { "name": "calculate", ... },
      { "name": "reverse_text", ... }
    ]
  }

=== Test 2: Call Calculator Tool ===
→ Request: { "name": "calculate", "arguments": { "a": 42, "b": 17 } }
← Response: { "content": [{ "text": "42 add 17 = 59" }] }
```

## 🔧 Connect to Claude Code

Edit your Claude Code config:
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

Then in Claude Code:
```
You: "Use the calculate tool to add 42 and 17"
Claude: "The result is 59"
```

## 📚 Documentation

| File | Description | Best For |
|------|-------------|----------|
| `MCP-GETTING-STARTED.md` | Complete walkthrough | First-time readers |
| `mcp-tutorial.md` | Deep dive into MCP | Understanding concepts |
| `simple-mcp-server/` | TypeScript example | JS/TS developers |
| `simple-mcp-server-python/` | Python example | Python developers |
| `test-mcp-server.js` | Test client | Testing & debugging |

## 🛠️ Key Features Demonstrated

### TypeScript Server
- ✅ Strong typing with TypeScript
- ✅ Official MCP SDK
- ✅ Comprehensive error handling
- ✅ In-memory data store
- ✅ JSON Schema validation

### Python Server
- ✅ Clean, Pythonic code
- ✅ Async/await syntax
- ✅ Decorator-based handlers
- ✅ Easy to extend
- ✅ Great for data workflows

### Test Client
- ✅ Automated test suite
- ✅ Interactive mode
- ✅ Colored output
- ✅ Request/response logging
- ✅ Works with any MCP server

## 💡 Real-World Use Cases

1. **Database Integration**: Query databases safely
2. **API Wrappers**: Integrate external APIs
3. **File Operations**: Controlled file system access
4. **Business Logic**: Custom domain-specific tools
5. **Data Processing**: Transform and analyze data

## 🔐 Security Highlights

- ✅ Input validation on all parameters
- ✅ Error messages don't leak sensitive data
- ✅ No arbitrary code execution
- ✅ Proper error boundaries
- ✅ Logging to stderr (not stdout)

## 🎓 Skill Level Guide

**Beginner**: Run examples, connect to Claude Code
**Intermediate**: Add new tools, customize resources
**Advanced**: Build production servers, implement auth

## 📖 Additional Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [MCP Specification](https://spec.modelcontextprotocol.io/)
- [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)

## 🎯 Next Steps

1. Run one of the example servers
2. Test it with the test client
3. Connect it to Claude Code
4. Modify the code to add your own tools
5. Build something amazing!

## 🤝 Contributing

Found a bug or want to improve the examples? Pull requests welcome!

## ❓ Need Help?

- Check `MCP-GETTING-STARTED.md` for detailed troubleshooting
- Review the example code comments
- Check server logs (stderr output)
- Join the MCP community

## 📝 License

MIT - Use freely for learning and projects

---

**Start here**: Open `MCP-GETTING-STARTED.md` and follow along! 🚀
