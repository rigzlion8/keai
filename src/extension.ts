import * as vscode from 'vscode';
import { ProfilePanel } from './panels/ProfilePanel';
import { ChatPanel } from './panels/ChatPanel';
import { callAiModel } from './api/aiClient';

export async function activate(context: vscode.ExtensionContext) {
  // On activate, prompt user if no provider/model set
  await promptForProviderAndModel();

  context.subscriptions.push(
    vscode.commands.registerCommand('codeanalyzer.openProfile', () => {
      ProfilePanel.createOrShow(context.extensionUri, context);
    }),
    vscode.commands.registerCommand('codeanalyzer.openChat', () => {
      ChatPanel.createOrShow(context.extensionUri, context);
    }),
    vscode.commands.registerCommand('codeanalyzer.analyzeCode', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage('No active editor');
        return;
      }
      const code = editor.document.getText(editor.selection);
      if (!code) {
        vscode.window.showInformationMessage('Please select code to analyze.');
        return;
      }

      const apiKey = await context.secrets.get('codeAnalyzerApiKey');
      if (!apiKey) {
        vscode.window.showErrorMessage('API Key not found. Please set it in the Profile.');
        return;
      }

      const config = vscode.workspace.getConfiguration('codeAnalyzer');
      const provider = config.get('apiProvider') as string || 'openAI';
      const model = config.get('model') as string || 'gpt-4';

      try {
        const suggestions = await callAiModel(apiKey, model, code, provider);
        vscode.window.showInformationMessage('AI Analysis:', { modal: false, detail: suggestions });
      } catch (e: any) {
        vscode.window.showErrorMessage(`Error: ${e.message}`);
      }
    }),
    vscode.commands.registerCommand('codeanalyzer.openChatMessage', () => {
      // This command opens the chat panel, same as openChat
      ChatPanel.createOrShow(context.extensionUri, context);
    }),

    // Register WebviewView provider for sidebar chat view
    vscode.window.registerWebviewViewProvider(
      'codeAnalyzerChatView',
      new ChatSidebarViewProvider(context.extensionUri, context)
    ),
    vscode.commands.registerCommand('codeanalyzer.focusChatView', () => {
      vscode.commands.executeCommand('codeAnalyzerChatView.focus');
    })
  );
}

async function promptForProviderAndModel() {
  const config = vscode.workspace.getConfiguration('codeAnalyzer');
  let provider = config.get('apiProvider') as string | undefined;
  let model = config.get('model') as string | undefined;

  if (!provider) {
    const selectedProvider = await vscode.window.showQuickPick(['openAI', 'deepseek'], {
      placeHolder: 'Select AI API provider'
    });
    if (selectedProvider) {
      provider = selectedProvider;
      await config.update('apiProvider', provider, vscode.ConfigurationTarget.Global);
    }
  }

  if (!model) {
    if (provider === 'deepseek') {
      const selectedModel = await vscode.window.showQuickPick(['deepseek-chat', 'deepseek-coder'], {
        placeHolder: `Select model for ${provider}`
      });
      if (selectedModel) {
        model = selectedModel;
        await config.update('model', model, vscode.ConfigurationTarget.Global);
      }
    } else {
      // default to openAI choices
      const selectedModel = await vscode.window.showQuickPick(['gpt-4', 'gpt-3.5-turbo'], {
        placeHolder: `Select model for ${provider}`
      });
      if (selectedModel) {
        model = selectedModel;
        await config.update('model', model, vscode.ConfigurationTarget.Global);
      }
    }
  }
}

class ChatSidebarViewProvider implements vscode.WebviewViewProvider {
  private _view?: vscode.WebviewView;
  private _context: vscode.ExtensionContext;
  private _extensionUri: vscode.Uri;

  constructor(extensionUri: vscode.Uri, context: vscode.ExtensionContext) {
    this._extensionUri = extensionUri;
    this._context = context;
  }

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri]
    };

    webviewView.webview.html = this._getHtml(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(async (message) => {
      if (message.command === 'sendMessage') {
        const apiKey = await this._context.secrets.get('codeAnalyzerApiKey');
        const config = vscode.workspace.getConfiguration('codeAnalyzer');
        const provider = config.get('apiProvider') as string || 'openAI';
        const model = config.get('model') as string || 'gpt-4';

        if (!apiKey) {
          webviewView.webview.postMessage({ command: 'showError', text: 'API Key missing. Please set it in Profile.' });
          return;
        }

        try {
          const aiResponse = await callAiModel(apiKey, model, message.text, provider);
          webviewView.webview.postMessage({ command: 'showResponse', text: aiResponse });
        } catch (error: any) {
          webviewView.webview.postMessage({ command: 'showError', text: `Error: ${error.message}` });
        }
      }
    });
  }

  private _getHtml(webview: vscode.Webview): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <body>
        <h3>Code Analyzer Chat</h3>
        <div id="chat" style="height: 250px; overflow-y:auto; border: 1px solid #ddd; padding: 8px;"></div>
        <input type="text" id="messageInput" style="width: 70%;" placeholder="Type your message here..." />
        <button onclick="sendMessage()">Send</button>

        <script>
          const vscode = acquireVsCodeApi();
          const chat = document.getElementById('chat');
          const input = document.getElementById('messageInput');

          window.addEventListener('message', event => {
            const message = event.data;
            if (message.command === 'showResponse') {
              chat.innerHTML += '<div><b>AI:</b> ' + message.text + '</div>';
              chat.scrollTop = chat.scrollHeight;
            } else if(message.command === 'showError') {
              chat.innerHTML += '<div style="color: red;"><b>Error:</b> ' + message.text + '</div>';
              chat.scrollTop = chat.scrollHeight;
            }
          });

          function sendMessage() {
            const text = input.value.trim();
            if(text){
              chat.innerHTML += '<div><b>You:</b> ' + text + '</div>';
              input.value = '';
              vscode.postMessage({ command: 'sendMessage', text });
            }
          }
          
          // Allow sending message with Enter key
          input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
              sendMessage();
            }
          });
        </script>
      </body>
      </html>
    `;
  }
}

export function deactivate() {}