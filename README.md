# VS Code MCP Cursor Extension

このVS Code拡張機能は、Model Context Protocol (MCP)サーバーを起動し、Claude Codeから任意の位置にカーソルを移動できるようにします。

## 機能

- コマンドパレットからMCPサーバーを起動
- Claude Codeから`move_cursor`ツールを使用してカーソル位置を制御
- VS Codeエディタのアクティブファイルのカーソルを任意の行・列に移動

## 使用方法

### 1. 拡張機能のインストール

```bash
# 依存関係のインストール
npm install

# TypeScriptのコンパイル
npm run compile
```

### 2. VS Codeで拡張機能を起動

1. VS Codeでこのプロジェクトフォルダを開く
2. `F5`キーを押して拡張機能開発ウィンドウを起動

### 3. MCPサーバーの起動

1. コマンドパレット (`Ctrl+Shift+P` / `Cmd+Shift+P`) を開く
2. `Start MCP Server` を選択
3. 出力ウィンドウに表示される設定情報をコピー

### 4. Claude CodeからMCPサーバーに接続

Claude CodeのMCP設定ファイル（通常は `~/.claude/mcp.json` または `~/Library/Application Support/Claude/claude_desktop_config.json`）に以下を追加：

```json
{
  "mcpServers": {
    "vscode-cursor-control": {
      "command": "node",
      "args": ["/path/to/vscode-extention-for-claude/out/mcp-server-standalone.js"]
    }
  }
}
```

**注意**: `/path/to/vscode-extention-for-claude/out/mcp-server-standalone.js` は実際のパスに置き換えてください。拡張機能起動時に表示される正確なパスを使用してください。

### 5. Claude Codeで使用

Claude Codeから以下のようにカーソルを移動できます：

```
Claude Codeへのプロンプト例:
「VS Codeのextension.tsファイルの10行目にカーソルを移動してください」
```

Claude Codeは自動的に`move_cursor`ツールを使用してカーソルを移動します。

## 利用可能なコマンド

- `Start MCP Server`: MCPサーバーを起動
- `Stop MCP Server`: MCPサーバーを停止

## MCP ツール

### `move_cursor`

VS Codeのアクティブエディタのカーソルを指定した位置に移動します。

**パラメータ:**
- `line` (number, required): 移動先の行番号（0-indexed）
- `character` (number, optional): 移動先の文字位置（0-indexed）、デフォルトは0

**使用例:**

```json
{
  "name": "move_cursor",
  "arguments": {
    "line": 10,
    "character": 5
  }
}
```

## 開発

```bash
# 依存関係のインストール
npm install

# TypeScriptのコンパイル（watch mode）
npm run watch

# リント
npm run lint
```

## ファイル構成

- `src/extension.ts` - VS Code拡張機能のメインファイル
- `src/mcp-server.ts` - MCPサーバーのロジック
- `src/mcp-server-standalone.ts` - MCPサーバーのスタンドアロン起動スクリプト
- `package.json` - 拡張機能のマニフェストファイル
- `tsconfig.json` - TypeScriptの設定ファイル

## トラブルシューティング

### MCPサーバーが起動しない

- VS Codeの出力ウィンドウ（"MCP Server"チャンネル）でエラーメッセージを確認
- TypeScriptが正しくコンパイルされているか確認（`npm run compile`）
- Node.jsのバージョンを確認（v20以上推奨）

### Claude Codeから接続できない

- MCP設定ファイルのパスが正しいか確認
- Claude Codeを再起動
- MCPサーバーのログを確認（VS Codeのデバッグコンソール）

### カーソルが移動しない

- VS Codeでファイルが開かれているか確認
- 指定した行番号・文字位置がドキュメントの範囲内か確認
- VS Codeのデバッグコンソールでエラーメッセージを確認

## ライセンス

MIT
