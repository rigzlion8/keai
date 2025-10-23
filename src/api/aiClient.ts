import * as https from 'https';

export async function callAiModel(apiKey: string, model: string, input: string, provider: string): Promise<string> {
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
    const options: https.RequestOptions = {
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

    const req = https.request(options, (res: any) => {
      let data = '';

      res.on('data', (chunk: string) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const parsedData = JSON.parse(data);
          resolve(parsedData.suggestion ?? 'No suggestions available');
        } catch (error) {
          reject(new Error('Failed to parse response'));
        }
      });
    });

    req.on('error', (error: Error) => {
      reject(new Error(`API error: ${error.message}`));
    });

    req.write(requestData);
    req.end();
  });
}
