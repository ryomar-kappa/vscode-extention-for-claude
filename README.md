# Hello World Extension

シンプルなVS Code拡張機能のサンプルです。

## 機能

この拡張機能は、コマンドパレットから「Hello World」コマンドを実行すると、情報メッセージを表示します。

## 使い方

1. VS Codeでこのプロジェクトを開く
2. F5キーを押して拡張機能をデバッグモードで実行
3. 新しいVS Codeウィンドウが開きます
4. コマンドパレット（Ctrl+Shift+P / Cmd+Shift+P）を開く
5. "Hello World" と入力してコマンドを実行

## 開発環境のセットアップ

```bash
# 依存関係をインストール
npm install

# コンパイル
npm run compile

# ウォッチモード（自動コンパイル）
npm run watch
```

## ファイル構成

- `src/extension.ts` - 拡張機能のメインファイル
- `package.json` - 拡張機能のマニフェストファイル
- `tsconfig.json` - TypeScriptの設定ファイル
