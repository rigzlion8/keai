export interface AIConfig {
    apiKey: string;
    model: string;
    maxTokens: number;
}

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
}

export interface UserProfile {
    name: string;
    expertise: string[];
    preferences: {
        language: string;
        theme: string;
    };
}
