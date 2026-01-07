/**
 * Config Types - Pure type definitions only
 */

export type ReasoningEffortType = 'minimal' | 'low' | 'medium' | 'high';
export type ReasoningEffort = ReasoningEffortType;

export enum ModelSize {
    LITE = 'lite',
    REGULAR = 'regular',
    LARGE = 'large',
}

export interface AIModelConfig {
    name: string;
    size: ModelSize;
    provider: string;
    creditCost: number;
    contextSize: number;
    nonReasoning?: boolean;
    directOverride?: boolean;
}

// Claude-only configuration for viber
// All inference powered by Anthropic's Claude models
const MODELS_MASTER = {
    DISABLED: {
        id: 'disabled',
        config: {
            name: 'Disabled',
            size: ModelSize.LITE,
            provider: 'None',
            creditCost: 0,
            contextSize: 0,
        }
    },

    // --- Anthropic Claude Models (Primary Provider) ---
    CLAUDE_4_5_OPUS: {
        id: 'anthropic/claude-opus-4-5-20251101',
        config: {
            name: 'Claude 4.5 Opus',
            size: ModelSize.LARGE,
            provider: 'anthropic',
            creditCost: 20,
            contextSize: 200000,
        }
    },
    CLAUDE_4_5_SONNET: {
        id: 'anthropic/claude-sonnet-4-5-20250514',
        config: {
            name: 'Claude 4.5 Sonnet',
            size: ModelSize.REGULAR,
            provider: 'anthropic',
            creditCost: 12,
            contextSize: 200000,
        }
    },
    CLAUDE_4_SONNET: {
        id: 'anthropic/claude-sonnet-4-20250514',
        config: {
            name: 'Claude 4 Sonnet',
            size: ModelSize.REGULAR,
            provider: 'anthropic',
            creditCost: 12,
            contextSize: 200000,
        }
    },
    CLAUDE_4_5_HAIKU: {
        id: 'anthropic/claude-haiku-4-5-20250514',
        config: {
            name: 'Claude 4.5 Haiku',
            size: ModelSize.LITE,
            provider: 'anthropic',
            creditCost: 4,
            contextSize: 200000,
        }
    },
} as const;

/**
 * Generated AIModels object
 */
export const AIModels = Object.fromEntries(
    Object.entries(MODELS_MASTER).map(([key, value]) => [key, value.id])
) as { [K in keyof typeof MODELS_MASTER]: typeof MODELS_MASTER[K]['id'] };

/**
 * Type definition for AIModels values.
 */
export type AIModels = typeof AIModels[keyof typeof AIModels];

/**
 * Configuration map for all AI Models.
 * Usage: AI_MODEL_CONFIG[AIModels.CLAUDE_4_5_SONNET]
 */
export const AI_MODEL_CONFIG: Record<AIModels, AIModelConfig> = Object.fromEntries(
    Object.values(MODELS_MASTER).map((entry) => [entry.id, entry.config])
) as Record<AIModels, AIModelConfig>;

/**
 * Dynamically generated list of Lite models based on ModelSize.LITE
 */
export const LiteModels: AIModels[] = Object.values(MODELS_MASTER)
    .filter((entry) => entry.config.size === ModelSize.LITE)
    .map((entry) => entry.id);

export const RegularModels: AIModels[] = Object.values(MODELS_MASTER)
    .filter((entry) => entry.config.size === ModelSize.REGULAR || entry.config.size === ModelSize.LITE)
    .map((entry) => entry.id);

export const AllModels: AIModels[] = Object.values(MODELS_MASTER)
    .map((entry) => entry.id);

export interface AgentConstraintConfig {
    allowedModels: Set<AIModels>;
    enabled: boolean;
}

export interface AgentConstraintConfig {
    allowedModels: Set<AIModels>;
    enabled: boolean;
}

export interface ModelConfig {
    name: AIModels | string;
    reasoning_effort?: ReasoningEffort;
    max_tokens?: number;
    temperature?: number;
    frequency_penalty?: number;
    fallbackModel?: AIModels | string;
}

export interface AgentConfig {
    templateSelection: ModelConfig;
    blueprint: ModelConfig;
    projectSetup: ModelConfig;
    phaseGeneration: ModelConfig;
    phaseImplementation: ModelConfig;
    firstPhaseImplementation: ModelConfig;
    fileRegeneration: ModelConfig;
    screenshotAnalysis: ModelConfig;
    realtimeCodeFixer: ModelConfig;
    fastCodeFixer: ModelConfig;
    conversationalResponse: ModelConfig;
    deepDebugger: ModelConfig;
    agenticProjectBuilder: ModelConfig;
}

// Provider and reasoning effort types for validation
export type ProviderOverrideType = 'cloudflare' | 'direct';

export type AgentActionKey = keyof AgentConfig;

/**
 * Metadata used in agent for inference and other tasks
 */
export type InferenceMetadata = {
    agentId: string;
    userId: string;
    // llmRateLimits: LLMCallsRateLimitConfig;
}

export type InferenceRuntimeOverrides = {
	/** Provider API keys (BYOK) keyed by provider id, e.g. "openai" -> key. */
	userApiKeys?: Record<string, string>;
	/** Optional AI gateway override (baseUrl + token). */
	aiGatewayOverride?: { baseUrl: string; token: string };
};

/**
 * Runtime-only overrides used for inference.
 * This is never persisted in Durable Object state.
 */
export interface InferenceContext {
    metadata: InferenceMetadata;
    enableRealtimeCodeFix: boolean;
    enableFastSmartCodeFix: boolean;
    abortSignal?: AbortSignal;
    userModelConfigs?: Record<AgentActionKey, ModelConfig>;
    runtimeOverrides?: InferenceRuntimeOverrides;
}

/**
 * SDK-facing credential payload
 */
export type CredentialsPayload = {
	providers?: Record<string, { apiKey: string }>;
	aiGateway?: { baseUrl: string; token: string };
};

export function credentialsToRuntimeOverrides(
	credentials: CredentialsPayload | undefined,
): InferenceRuntimeOverrides | undefined {
	if (!credentials) return undefined;

	const userApiKeys: Record<string, string> = {};
	for (const [provider, v] of Object.entries(credentials.providers ?? {})) {
		if (v.apiKey) userApiKeys[provider] = v.apiKey;
	}

	const hasKeys = Object.keys(userApiKeys).length > 0;
	return {
		...(hasKeys ? { userApiKeys } : {}),
		...(credentials.aiGateway ? { aiGatewayOverride: credentials.aiGateway } : {}),
	};
}

export function isValidAIModel(value: string): value is AIModels {
  return Object.values(AIModels).includes(value as AIModels);
}

export function toAIModel(value: string | null | undefined): AIModels | undefined {
  if (!value) return undefined;
  return isValidAIModel(value) ? value : undefined;
}
