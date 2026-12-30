export type AiServiceMode = "official" | "byok";
export type AiReasoningEffort = "none" | "low" | "medium" | "high";

export interface AiByokPresetOption {
  id: string;
  label: string;
  baseUrl: string;
  model: string;
}

export const DEFAULT_BYOK_PROVIDER_PRESETS: readonly AiByokPresetOption[] = [
  {
    id: "deepseek",
    label: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  },
  {
    id: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
  },
  {
    id: "siliconflow",
    label: "硅基流动",
    baseUrl: "https://api.siliconflow.cn/v1",
    model: "Qwen/Qwen2.5-72B-Instruct",
  },
];

export interface AiByokEndpointConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export type AiChatMessagePart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export interface AiChatMessage {
  role: "system" | "user" | "assistant";
  content: string | AiChatMessagePart[];
}

export interface AiCompletionOptions {
  temperature?: number;
  timeoutMs?: number;
}

export interface AiStreamOptions extends AiCompletionOptions {
  onDelta?: (delta: string, accumulated: string) => void;
  onReasoningDelta?: (delta: string, accumulated: string) => void;
  shouldContinue?: () => boolean;
}

export interface OfficialAiBridge {
  isReady: () => boolean;
  modelLabel: () => string;
  requestCompletion: (
    messages: AiChatMessage[],
    signal: AbortSignal,
    options?: AiCompletionOptions,
  ) => Promise<string>;
  requestStream?: (
    messages: AiChatMessage[],
    signal: AbortSignal,
    options?: AiStreamOptions,
  ) => Promise<string>;
}
