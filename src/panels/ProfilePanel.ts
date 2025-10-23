import * as vscode from 'vscode';

export class ProfilePanel {
  public static currentPanel: ProfilePanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private readonly _context: vscode.ExtensionContext;

  public static createOrShow(extensionUri: vscode.Uri, context: vscode.ExtensionContext) {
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

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri, context: vscode.ExtensionContext) {
    this._panel = panel;
    this._extensionUri = extensionUri;
    this._context = context;

    this._panel.webview.html = this._getHtmlForWebview();

    this._panel.webview.onDidReceiveMessage(
      async (message) => {
        switch (message.command) {
          case 'saveApiKey':
            await this._context.secrets.store('codeAnalyzerApiKey', message.apiKey);
            vscode.window.showInformationMessage('API Key saved successfully.');
            break;
          case 'saveModel':
            await vscode.workspace.getConfiguration('codeAnalyzer').update('model', message.model, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage('Model preference saved.');
            break;
          case 'saveProvider':
            await vscode.workspace.getConfiguration('codeAnalyzer').update('apiProvider', message.provider, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage('Provider preference saved.');
            break;
        }
      },
      undefined,
      context.subscriptions
    );

    this._panel.onDidDispose(() => {
      ProfilePanel.currentPanel = undefined;
    }, null, context.subscriptions);
  }

  private _getHtmlForWebview(): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <body>
        <h2>Profile Settings</h2>
        
        <label for="provider">AI Provider:</label>
        <select id="provider" style="width: 100%;">
          <option value="openAI">OpenAI</option>
          <option value="deepseek">DeepSeek</option>
        </select>
        <br/>
        
        <label for="apiKey">API Key:</label>
        <input type="password" id="apiKey" style="width: 100%;"/>
        <br/>
        
        <label for="model">Model:</label>
        <select id="model" style="width: 100%;">
          <option value="gpt-4">GPT-4</option>
          <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
          <option value="deepseek-chat">DeepSeek Chat</option>
          <option value="deepseek-coder">DeepSeek Coder</option>
        </select>
        <br/><br/>
        
        <button onclick="saveSettings()">Save Settings</button>

        <script>
          const vscode = acquireVsCodeApi();
          
          function saveSettings() {
            const provider = document.getElementById('provider').value;
            const apiKey = document.getElementById('apiKey').value;
            const model = document.getElementById('model').value;
            
            vscode.postMessage({command: 'saveProvider', provider});
            vscode.postMessage({command: 'saveApiKey', apiKey});
            vscode.postMessage({command: 'saveModel', model});
          }
        </script>
      </body>
      </html>
    `;
  }
}