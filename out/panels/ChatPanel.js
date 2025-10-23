"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatPanel = void 0;
const vscode = require("vscode");
const aiClient_1 = require("../api/aiClient");
class ChatPanel {
    static createOrShow(extensionUri, context) {
        const column = vscode.window.activeTextEditor ? vscode.window.activeTextEditor.viewColumn : undefined;
        if (ChatPanel.currentPanel) {
            ChatPanel.currentPanel._panel.reveal(column);
            return;
        }
        const panel = vscode.window.createWebviewPanel('chat', 'AI Chat', column || vscode.ViewColumn.One, {
            enableScripts: true
        });
        ChatPanel.currentPanel = new ChatPanel(panel, extensionUri, context);
    }
    constructor(panel, extensionUri, context) {
        this._chatHistory = [];
        this._panel = panel;
        this._extensionUri = extensionUri;
        this._context = context;
        this._panel.webview.html = this._getHtmlForWebview();
        this._panel.webview.onDidReceiveMessage(async (message) => {
            if (message.command === 'sendMessage') {
                const userMessage = message.text;
                this._chatHistory.push({ role: 'user', content: userMessage });
                const apiKey = await this._context.secrets.get('codeAnalyzerApiKey');
                if (!apiKey) {
                    this._postMessage({ command: 'showError', text: 'API Key missing. Set it on the Profile page.' });
                    return;
                }
                const model = vscode.workspace.getConfiguration('codeAnalyzer').get('model') || 'default-model';
                try {
                    const provider = vscode.workspace.getConfiguration('codeAnalyzer').get('apiProvider') || 'openAI';
                    const response = await (0, aiClient_1.callAiModel)(apiKey, model, userMessage, provider);
                    this._chatHistory.push({ role: 'assistant', content: response });
                    this._postMessage({ command: 'showResponse', text: response });
                }
                catch (error) {
                    this._postMessage({ command: 'showError', text: 'Error communicating with the AI service.' });
                }
            }
        }, undefined, context.subscriptions);
        this._panel.onDidDispose(() => {
            ChatPanel.currentPanel = undefined;
        }, null, context.subscriptions);
    }
    _postMessage(message) {
        this._panel.webview.postMessage(message);
    }
    _getHtmlForWebview() {
        return `
      <!DOCTYPE html>
      <html lang="en">
      <body>
        <h2>AI Chat</h2>
        <div id="chat" style="height: 300px; overflow-y: auto; border: 1px solid #ccc; padding: 8px;"></div>
        <input type="text" id="input" style="width: 80%;" />
        <button onclick="sendMessage()">Send</button>

        <script>
          const vscode = acquireVsCodeApi();
          const chat = document.getElementById('chat');
          const input = document.getElementById('input');

          window.addEventListener('message', event => {
            const message = event.data;
            if(message.command === 'showResponse') {
              chat.innerHTML += '<div><b>AI:</b> ' + message.text + '</div>';
              chat.scrollTop = chat.scrollHeight;
            } else if(message.command === 'showError') {
              alert(message.text);
            }
          });

          function sendMessage() {
            const text = input.value.trim();
            if(text){
              chat.innerHTML += '<div><b>You:</b> ' + text + '</div>';
              input.value = '';
              vscode.postMessage({command:'sendMessage', text});
            }
          }
        </script>
      </body>
      </html>
    `;
    }
}
exports.ChatPanel = ChatPanel;
//# sourceMappingURL=ChatPanel.js.map