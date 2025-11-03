#!/usr/bin/env node

/**
 * MCP Server Test Client
 *
 * This script helps you test your MCP server by sending JSON-RPC requests
 * and displaying the responses.
 */

import { spawn } from 'child_process';
import * as readline from 'readline';

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

class MCPTester {
  constructor(command, args) {
    this.requestId = 1;
    this.server = spawn(command, args);
    this.setupServerHandlers();
  }

  setupServerHandlers() {
    this.server.stdout.on('data', (data) => {
      try {
        const responses = data.toString().split('\n').filter(line => line.trim());
        responses.forEach(response => {
          if (response.trim()) {
            const json = JSON.parse(response);
            this.displayResponse(json);
          }
        });
      } catch (error) {
        console.log(`${colors.yellow}Raw output:${colors.reset}`, data.toString());
      }
    });

    this.server.stderr.on('data', (data) => {
      console.log(`${colors.cyan}[Server Log]${colors.reset}`, data.toString().trim());
    });

    this.server.on('error', (error) => {
      console.error(`${colors.red}Failed to start server:${colors.reset}`, error.message);
      process.exit(1);
    });

    this.server.on('close', (code) => {
      console.log(`${colors.yellow}Server exited with code ${code}${colors.reset}`);
      process.exit(code);
    });
  }

  sendRequest(method, params = {}) {
    const request = {
      jsonrpc: '2.0',
      id: this.requestId++,
      method,
      params,
    };

    console.log(`\n${colors.bright}${colors.blue}→ Request:${colors.reset}`);
    console.log(JSON.stringify(request, null, 2));

    this.server.stdin.write(JSON.stringify(request) + '\n');
  }

  displayResponse(response) {
    console.log(`\n${colors.bright}${colors.green}← Response:${colors.reset}`);
    console.log(JSON.stringify(response, null, 2));
  }

  async initialize() {
    console.log(`${colors.bright}Starting MCP Server Test Client${colors.reset}\n`);

    // Send initialize request
    this.sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'mcp-test-client',
        version: '1.0.0',
      },
    });

    // Wait a bit for initialization
    await new Promise(resolve => setTimeout(resolve, 500));

    // Send initialized notification
    const notification = {
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    };
    this.server.stdin.write(JSON.stringify(notification) + '\n');

    // Wait a bit more
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  async runDemo() {
    await this.initialize();

    console.log(`\n${colors.bright}Running automated tests...${colors.reset}\n`);

    // Test 1: List tools
    console.log(`\n${colors.yellow}=== Test 1: List Tools ===${colors.reset}`);
    this.sendRequest('tools/list');
    await this.wait(500);

    // Test 2: Call calculator tool
    console.log(`\n${colors.yellow}=== Test 2: Call Calculator Tool ===${colors.reset}`);
    this.sendRequest('tools/call', {
      name: 'calculate',
      arguments: {
        operation: 'add',
        a: 42,
        b: 17,
      },
    });
    await this.wait(500);

    // Test 3: List resources
    console.log(`\n${colors.yellow}=== Test 3: List Resources ===${colors.reset}`);
    this.sendRequest('resources/list');
    await this.wait(500);

    // Test 4: Read a resource
    console.log(`\n${colors.yellow}=== Test 4: Read Resource ===${colors.reset}`);
    this.sendRequest('resources/read', {
      uri: 'config://server',
    });
    await this.wait(500);

    // Test 5: List prompts
    console.log(`\n${colors.yellow}=== Test 5: List Prompts ===${colors.reset}`);
    this.sendRequest('prompts/list');
    await this.wait(500);

    // Test 6: Get a prompt
    console.log(`\n${colors.yellow}=== Test 6: Get Prompt ===${colors.reset}`);
    this.sendRequest('prompts/get', {
      name: 'summarize_text',
      arguments: {
        text: 'The Model Context Protocol (MCP) is an open standard that enables seamless integration between AI assistants and external data sources.',
        max_sentences: 1,
      },
    });
    await this.wait(500);

    console.log(`\n${colors.bright}${colors.green}All tests completed!${colors.reset}\n`);
    console.log(`Press Ctrl+C to exit or continue testing interactively.\n`);
  }

  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  startInteractive() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false,
    });

    console.log(`\n${colors.bright}Interactive mode:${colors.reset} Send JSON-RPC requests`);
    console.log('Example: {"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}');
    console.log('Press Ctrl+C to exit\n');

    rl.on('line', (line) => {
      try {
        const request = JSON.parse(line);
        console.log(`${colors.bright}${colors.blue}→ Sending:${colors.reset}`, line);
        this.server.stdin.write(line + '\n');
      } catch (error) {
        console.error(`${colors.red}Invalid JSON:${colors.reset}`, error.message);
      }
    });
  }
}

// Main
const args = process.argv.slice(2);

if (args.length < 1) {
  console.log(`
${colors.bright}MCP Server Test Client${colors.reset}

Usage:
  node test-mcp-server.js <command> [args...] [--interactive]

Examples:
  # Test TypeScript server
  node test-mcp-server.js node simple-mcp-server/build/index.js

  # Test Python server
  node test-mcp-server.js python simple-mcp-server-python/server.py

  # Interactive mode
  node test-mcp-server.js node simple-mcp-server/build/index.js --interactive

Flags:
  --interactive    Skip automated tests and go straight to interactive mode
`);
  process.exit(1);
}

const interactive = args.includes('--interactive');
const serverArgs = args.filter(arg => arg !== '--interactive');
const command = serverArgs[0];
const commandArgs = serverArgs.slice(1);

const tester = new MCPTester(command, commandArgs);

if (interactive) {
  tester.initialize().then(() => {
    tester.startInteractive();
  });
} else {
  tester.runDemo().then(() => {
    tester.startInteractive();
  });
}

// Handle cleanup
process.on('SIGINT', () => {
  console.log(`\n${colors.yellow}Shutting down...${colors.reset}`);
  tester.server.kill();
  process.exit(0);
});
