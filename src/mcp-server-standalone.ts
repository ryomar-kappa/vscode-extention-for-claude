#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

/**
 * VS Code拡張機能とIPC経由で通信するためのグローバル変数
 */
let ipcCallback: ((data: any) => void) | null = null;

// プロセス間通信のセットアップ（親プロセスから受信）
process.on('message', (message: any) => {
  if (message.type === 'ipc-callback') {
    // 親プロセスから送られてきたメッセージを処理
    console.error('Received IPC message:', message);
  }
});

/**
 * 親プロセス（VS Code拡張機能）にメッセージを送信
 */
function sendToParent(data: any) {
  if (process.send) {
    process.send(data);
  }
}

/**
 * MCPサーバーのメイン関数
 */
async function main() {
  const server = new Server(
    {
      name: 'vscode-cursor-control',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // カーソル移動ツールの定義
  const moveCursorTool: Tool = {
    name: 'move_cursor',
    description: 'Move the cursor to a specific line and character position in the active text editor',
    inputSchema: {
      type: 'object',
      properties: {
        line: {
          type: 'number',
          description: 'The line number (0-indexed) to move the cursor to',
        },
        character: {
          type: 'number',
          description: 'The character position (0-indexed) on the line to move the cursor to',
          default: 0,
        },
      },
      required: ['line'],
    },
  };

  // ツール一覧のハンドラー
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [moveCursorTool],
    };
  });

  // ツール実行のハンドラー
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === 'move_cursor') {
      const line = request.params.arguments?.line as number;
      const character = (request.params.arguments?.character as number) || 0;

      try {
        // 親プロセス（VS Code拡張機能）にカーソル移動リクエストを送信
        sendToParent({
          type: 'move-cursor',
          line,
          character,
        });

        // 少し待って、親プロセスからの応答を待つ
        // 実際の実装では、Promise/callbackベースの応答待ちが必要
        await new Promise((resolve) => setTimeout(resolve, 100));

        return {
          content: [
            {
              type: 'text',
              text: `Cursor move request sent: line ${line}, character ${character}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error moving cursor: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
        };
      }
    }

    return {
      content: [
        {
          type: 'text',
          text: `Unknown tool: ${request.params.name}`,
        },
      ],
      isError: true,
    };
  });

  // stdio transportを使ってサーバーを起動
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('MCP Server started successfully');
}

// サーバーを起動
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
