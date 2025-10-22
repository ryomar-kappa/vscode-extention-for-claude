import * as vscode from 'vscode';
import * as cp from 'child_process';
import * as path from 'path';

let mcpServerProcess: cp.ChildProcess | null = null;

/**
 * 拡張機能が有効化されたときに呼ばれる関数
 */
export function activate(context: vscode.ExtensionContext) {
    console.log('VS Code MCP Cursor Extension が有効化されました！');

    // MCPサーバー起動コマンドを登録
    const startServerCommand = vscode.commands.registerCommand('vscode-mcp.startServer', async () => {
        if (mcpServerProcess) {
            vscode.window.showWarningMessage('MCP Server is already running');
            return;
        }

        try {
            // MCPサーバーのパスを取得
            const serverPath = path.join(context.extensionPath, 'out', 'mcp-server-standalone.js');

            // Node.jsでMCPサーバーを起動
            mcpServerProcess = cp.spawn('node', [serverPath], {
                stdio: ['pipe', 'pipe', 'pipe', 'ipc'],
            });

            // 子プロセスからのメッセージを処理
            mcpServerProcess.on('message', (message: any) => {
                if (message.type === 'move-cursor') {
                    moveCursor(message.line, message.character);
                }
            });

            // 標準出力を監視（デバッグ用）
            mcpServerProcess.stdout?.on('data', (data) => {
                console.log('MCP Server stdout:', data.toString());
            });

            // 標準エラー出力を監視
            mcpServerProcess.stderr?.on('data', (data) => {
                console.error('MCP Server stderr:', data.toString());
            });

            // プロセス終了時の処理
            mcpServerProcess.on('exit', (code, signal) => {
                console.log(`MCP Server exited with code ${code} and signal ${signal}`);
                mcpServerProcess = null;
                vscode.window.showInformationMessage(`MCP Server stopped`);
            });

            // MCPサーバーのプロセスIDを表示
            const serverInfo = `MCP Server started (PID: ${mcpServerProcess.pid})

To use this server with Claude Code, add the following to your MCP settings:

{
  "mcpServers": {
    "vscode-cursor-control": {
      "command": "node",
      "args": ["${serverPath}"]
    }
  }
}

The server provides the following tool:
- move_cursor: Move the cursor to a specific line and character position`;

            vscode.window.showInformationMessage('MCP Server started successfully!');

            // 設定情報をアウトプットチャンネルに表示
            const outputChannel = vscode.window.createOutputChannel('MCP Server');
            outputChannel.appendLine(serverInfo);
            outputChannel.show();

        } catch (error) {
            vscode.window.showErrorMessage(`Failed to start MCP Server: ${error}`);
            console.error('Error starting MCP Server:', error);
        }
    });

    // MCPサーバー停止コマンドを登録
    const stopServerCommand = vscode.commands.registerCommand('vscode-mcp.stopServer', () => {
        if (mcpServerProcess) {
            mcpServerProcess.kill();
            mcpServerProcess = null;
            vscode.window.showInformationMessage('MCP Server stopped');
        } else {
            vscode.window.showWarningMessage('MCP Server is not running');
        }
    });

    context.subscriptions.push(startServerCommand, stopServerCommand);
}

/**
 * カーソルを指定した位置に移動する関数
 */
function moveCursor(line: number, character: number = 0) {
    const editor = vscode.window.activeTextEditor;

    if (!editor) {
        console.error('No active text editor');
        return;
    }

    try {
        // カーソル位置を作成
        const position = new vscode.Position(line, character);

        // ドキュメントの範囲内かチェック
        const lineCount = editor.document.lineCount;
        if (line < 0 || line >= lineCount) {
            console.error(`Line ${line} is out of range. Document has ${lineCount} lines`);
            return;
        }

        const lineText = editor.document.lineAt(line).text;
        if (character < 0 || character > lineText.length) {
            console.error(`Character ${character} is out of range. Line ${line} has ${lineText.length} characters`);
            return;
        }

        // カーソルを移動
        editor.selection = new vscode.Selection(position, position);

        // カーソル位置を表示領域に表示
        editor.revealRange(
            new vscode.Range(position, position),
            vscode.TextEditorRevealType.InCenterIfOutsideViewport
        );

        console.log(`Cursor moved to line ${line}, character ${character}`);
    } catch (error) {
        console.error('Error moving cursor:', error);
    }
}

/**
 * 拡張機能が無効化されたときに呼ばれる関数
 */
export function deactivate() {
    console.log('VS Code MCP Cursor Extension が無効化されました');

    // MCPサーバーが起動している場合は停止
    if (mcpServerProcess) {
        mcpServerProcess.kill();
        mcpServerProcess = null;
    }
}
