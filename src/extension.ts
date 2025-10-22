import * as vscode from 'vscode';

/**
 * 拡張機能が有効化されたときに呼ばれる関数
 */
export function activate(context: vscode.ExtensionContext) {
    console.log('Hello World 拡張機能が有効化されました！');

    // コマンドを登録
    const disposable = vscode.commands.registerCommand('hello-world.helloWorld', () => {
        // 情報メッセージを表示
        vscode.window.showInformationMessage('Hello World from VS Code Extension!');
    });

    context.subscriptions.push(disposable);
}

/**
 * 拡張機能が無効化されたときに呼ばれる関数
 */
export function deactivate() {
    console.log('Hello World 拡張機能が無効化されました');
}
