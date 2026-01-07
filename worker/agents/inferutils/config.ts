import {
    AgentActionKey,
    AgentConfig,
    AgentConstraintConfig,
    AIModels,
    AllModels,
    LiteModels,
    RegularModels,
} from "./config.types";

//======================================================================================
// Claude-Only Agent Configuration
// All inference powered by Anthropic's Claude models for maximum quality
//======================================================================================

// Shared implementation config for code generation tasks
const SHARED_IMPLEMENTATION_CONFIG = {
    reasoning_effort: 'medium' as const,
    max_tokens: 64000,
    temperature: 1,
    fallbackModel: AIModels.CLAUDE_4_SONNET,
};

// Claude-powered agent configuration
export const AGENT_CONFIG: AgentConfig = {
    // Lightweight tasks - use Haiku for speed
    screenshotAnalysis: {
        name: AIModels.DISABLED,
        reasoning_effort: 'medium' as const,
        max_tokens: 8000,
        temperature: 1,
        fallbackModel: AIModels.CLAUDE_4_5_HAIKU,
    },
    realtimeCodeFixer: {
        name: AIModels.CLAUDE_4_5_HAIKU,
        reasoning_effort: 'low' as const,
        max_tokens: 32000,
        temperature: 0.2,
        fallbackModel: AIModels.CLAUDE_4_5_SONNET,
    },
    fastCodeFixer: {
        name: AIModels.DISABLED,
        reasoning_effort: undefined,
        max_tokens: 64000,
        temperature: 0.0,
        fallbackModel: AIModels.CLAUDE_4_5_SONNET,
    },
    templateSelection: {
        name: AIModels.CLAUDE_4_5_HAIKU,
        max_tokens: 2000,
        fallbackModel: AIModels.CLAUDE_4_5_SONNET,
        temperature: 0.6,
    },

    // Complex reasoning tasks - use Opus for best quality
    blueprint: {
        name: AIModels.CLAUDE_4_5_OPUS,
        reasoning_effort: 'high',
        max_tokens: 64000,
        fallbackModel: AIModels.CLAUDE_4_5_SONNET,
        temperature: 1,
    },
    deepDebugger: {
        name: AIModels.CLAUDE_4_5_OPUS,
        reasoning_effort: 'high',
        max_tokens: 32000,
        temperature: 1,
        fallbackModel: AIModels.CLAUDE_4_5_SONNET,
    },
    agenticProjectBuilder: {
        name: AIModels.CLAUDE_4_5_OPUS,
        reasoning_effort: 'high',
        max_tokens: 64000,
        temperature: 1,
        fallbackModel: AIModels.CLAUDE_4_5_SONNET,
    },

    // Code generation tasks - use Sonnet for balanced performance
    projectSetup: {
        name: AIModels.CLAUDE_4_5_SONNET,
        ...SHARED_IMPLEMENTATION_CONFIG,
    },
    phaseGeneration: {
        name: AIModels.CLAUDE_4_5_SONNET,
        ...SHARED_IMPLEMENTATION_CONFIG,
    },
    firstPhaseImplementation: {
        name: AIModels.CLAUDE_4_5_SONNET,
        ...SHARED_IMPLEMENTATION_CONFIG,
    },
    phaseImplementation: {
        name: AIModels.CLAUDE_4_5_SONNET,
        ...SHARED_IMPLEMENTATION_CONFIG,
    },
    fileRegeneration: {
        name: AIModels.CLAUDE_4_5_SONNET,
        reasoning_effort: 'medium',
        max_tokens: 32000,
        temperature: 0.5,
        fallbackModel: AIModels.CLAUDE_4_5_HAIKU,
    },

    // Conversational responses - use Sonnet for quality responses
    conversationalResponse: {
        name: AIModels.CLAUDE_4_5_SONNET,
        reasoning_effort: 'low',
        max_tokens: 8000,
        temperature: 1,
        fallbackModel: AIModels.CLAUDE_4_5_HAIKU,
    },
};

// Model constraints for each agent action
export const AGENT_CONSTRAINTS: Map<AgentActionKey, AgentConstraintConfig> = new Map([
    ['fastCodeFixer', {
        allowedModels: new Set([AIModels.DISABLED]),
        enabled: true,
    }],
    ['realtimeCodeFixer', {
        allowedModels: new Set([AIModels.DISABLED]),
        enabled: true,
    }],
    ['fileRegeneration', {
        allowedModels: new Set(AllModels),
        enabled: true,
    }],
    ['phaseGeneration', {
        allowedModels: new Set(AllModels),
        enabled: true,
    }],
    ['projectSetup', {
        allowedModels: new Set([...RegularModels, AIModels.CLAUDE_4_5_OPUS]),
        enabled: true,
    }],
    ['conversationalResponse', {
        allowedModels: new Set(RegularModels),
        enabled: true,
    }],
    ['templateSelection', {
        allowedModels: new Set(LiteModels),
        enabled: true,
    }],
]);