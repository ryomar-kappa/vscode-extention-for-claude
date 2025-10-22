import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import * as vscode from 'vscode';

/**
 * MCPサーバーを起動する関数
 */
export async function startMCPServer() {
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
        // アクティブなエディターを取得
        const editor = vscode.window.activeTextEditor;

        if (!editor) {
          return {
            content: [
              {
                type: 'text',
                text: 'Error: No active text editor found',
              },
            ],
          };
        }

        // カーソル位置を作成
        const position = new vscode.Position(line, character);

        // ドキュメントの範囲内かチェック
        const lineCount = editor.document.lineCount;
        if (line < 0 || line >= lineCount) {
          return {
            content: [
              {
                type: 'text',
                text: `Error: Line ${line} is out of range. Document has ${lineCount} lines (0-${lineCount - 1})`,
              },
            ],
          };
        }

        const lineText = editor.document.lineAt(line).text;
        if (character < 0 || character > lineText.length) {
          return {
            content: [
              {
                type: 'text',
                text: `Error: Character ${character} is out of range. Line ${line} has ${lineText.length} characters (0-${lineText.length})`,
              },
            ],
          };
        }

        // カーソルを移動
        editor.selection = new vscode.Selection(position, position);

        // カーソル位置を表示領域に表示
        editor.revealRange(
          new vscode.Range(position, position),
          vscode.TextEditorRevealType.InCenterIfOutsideViewport
        );

        return {
          content: [
            {
              type: 'text',
              text: `Successfully moved cursor to line ${line}, character ${character}`,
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
    };
  });

  // stdio transportを使ってサーバーを起動
  const transport = new StdioServerTransport();
  await server.connect(transport);

  return server;
}
