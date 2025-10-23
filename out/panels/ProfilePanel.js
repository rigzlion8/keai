"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfilePanel = void 0;
const vscode = require("vscode");
class ProfilePanel {
    static createOrShow(extensionUri, context) {
        const column = vscode.window.activeTextEditor ? vscode.window.activeTextEditor.viewColumn : undefined;
        if (ProfilePanel.currentPanel) {
            ProfilePanel.currentPanel._panel.reveal(column);
            return;
        }
        const panel = vscode.window.createWebviewPanel('profile', 'AI Profile', column || vscode.ViewColumn.One, {
            enableScripts: true
        });
        ProfilePanel.currentPanel = new ProfilePanel(panel, extensionUri, context);
    }
    constructor(panel, extensionUri, context) {
        this._panel = panel;
        this._extensionUri = extensionUri;
        this._context = context;
        this._panel.webview.html = this._getHtmlForWebview();
        this._panel.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case 'saveApiKey':
                    await this._context.secrets.store('codeAnalyzerApiKey', message.apiKey);
                    vscode.window.showInformationMessage('API Key saved successfully.');
                    break;
                case 'saveModel':
                    await vscode.workspace.getConfiguration('codeAnalyzer').update('model', message.model, vscode.ConfigurationTarget.Global);
                    vscode.window.showInformationMessage('Model preference saved.');
                    break;
            }
        }, undefined, context.subscriptions);
        this._panel.onDidDispose(() => {
            ProfilePanel.currentPanel = undefined;
        }, null, context.subscriptions);
    }
    _getHtmlForWebview() {
        return `
      <!DOCTYPE html>
      <html lang="en">
      <body>
        <h2>Profile Settings</h2>
        <label for="apiKey">API Key:</label>
        <input type="password" id="apiKey" style="width: 100%;"/>
        <br/>
        <label for="model">Model:</label>
        <select id="model" style="width: 100%;">
          <option value="default-model">Default Model</option>
          <option value="gpt-4">GPT-4</option>
          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
        </select>
        <br/><br/>
        <button onclick="saveSettings()">Save</button>

        <script>
          const vscode = acquireVsCodeApi();
          function saveSettings() {
            const apiKey = document.getElementById('apiKey').value;
            const model = document.getElementById('model').value;
            vscode.postMessage({command: 'saveApiKey', apiKey});
            vscode.postMessage({command: 'saveModel', model});
          }
        </script>
      </body>
      </html>
    `;
    }
}
exports.ProfilePanel = ProfilePanel;
//# sourceMappingURL=ProfilePanel.js.map