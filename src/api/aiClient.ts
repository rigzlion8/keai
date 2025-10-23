import * as https from 'https';

export async function callAiModel(apiKey: string, model: string, input: string, provider: string): Promise<string> {
  let endpoint = '';
  let requestData = '';

  if (provider === 'openAI') {
    endpoint = 'https://api.openai.com/v1/chat/completions';
    requestData = JSON.stringify({
      model: model,
      messages: [
        {
          role: 'user',
          content: input
        }
      ],
      max_tokens: 1000
    });
  } else if (provider === 'deepseek') {
    endpoint = 'https://api.deepseek.com/chat/completions';
    requestData = JSON.stringify({
      model: model,
      messages: [
        {
          role: 'user',
          content: input
        }
      ],
      max_tokens: 1000
    });
  } else {
    throw new Error(`Unsupported provider: ${provider}`);
  }

  return new Promise((resolve, reject) => {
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
          
          if (parsedData.error) {
            reject(new Error(parsedData.error.message || 'API error'));
            return;
          }

          // Extract response text based on provider response format
          if (provider === 'openAI') {
            resolve(parsedData.choices?.[0]?.message?.content || 'No response generated');
          } else if (provider === 'deepseek') {
            resolve(parsedData.choices?.[0]?.message?.content || 'No response generated');
          } else {
            resolve(parsedData.suggestion || 'No suggestions available');
          }
        } catch (error) {
          reject(new Error('Failed to parse response: ' + data));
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