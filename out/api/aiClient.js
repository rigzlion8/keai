"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.callAiModel = callAiModel;
const https = require("https");
async function callAiModel(apiKey, model, input, provider) {
    // Replace the URL with your actual AI service endpoint
    const endpoint = 'https://api.deepseek.com/v1/analyze';
    // For VS Code extensions, we need to use the https module
    return new Promise((resolve, reject) => {
        const requestData = JSON.stringify({
            model,
            input,
            provider
        });
        const url = new URL(endpoint);
        const options = {
            hostname: url.hostname,
            port: url.port || 443,
            path: url.pathname,
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestData)
            }
        };
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const parsedData = JSON.parse(data);
                    resolve(parsedData.suggestion ?? 'No suggestions available');
                }
                catch (error) {
                    reject(new Error('Failed to parse response'));
                }
            });
        });
        req.on('error', (error) => {
            reject(new Error(`API error: ${error.message}`));
        });
        req.write(requestData);
        req.end();
    });
}
//# sourceMappingURL=aiClient.js.map