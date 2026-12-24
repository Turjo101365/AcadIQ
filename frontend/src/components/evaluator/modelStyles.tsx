import { Sparkles, BrainCircuit, Layers, Cpu, ShieldCheck, Scale } from "lucide-react";
import type { ModelEvalResult, ModelVisualSpec } from "./types";

const PALETTES = [
  {
    badgeColor: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/30',
    borderColor: 'border-cyan-500/30 hover:border-cyan-500/60',
    textColor: 'text-cyan-600 dark:text-cyan-400',
    dotColor: 'bg-cyan-500',
    icon: BrainCircuit,
  },
  {
    badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
    borderColor: 'border-amber-500/30 hover:border-amber-500/60',
    textColor: 'text-amber-600 dark:text-amber-400',
    dotColor: 'bg-amber-500',
    icon: Sparkles,
  },
  {
    badgeColor: 'bg-primary-500/10 text-primary-700 dark:text-primary-300 border-primary-500/30',
    borderColor: 'border-primary-500/30 hover:border-primary-500/60',
    textColor: 'text-primary-600 dark:text-primary-400',
    dotColor: 'bg-primary-500',
    icon: Cpu,
  },
  {
    badgeColor: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
    borderColor: 'border-purple-500/30 hover:border-purple-500/60',
    textColor: 'text-purple-600 dark:text-purple-400',
    dotColor: 'bg-purple-500',
    icon: Layers,
  },
  {
    badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
    borderColor: 'border-emerald-500/30 hover:border-emerald-500/60',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    dotColor: 'bg-emerald-500',
    icon: ShieldCheck,
  },
];

const HEURISTIC_PALETTE = {
  badgeColor: 'bg-muted text-muted-foreground border-border',
  borderColor: 'border-dashed border-border',
  textColor: 'text-muted-foreground',
  dotColor: 'bg-muted-foreground',
  icon: Scale,
};

export function resolveModelSpec(id: string, data: ModelEvalResult, index: number): ModelVisualSpec {
  const isHeuristic = data.kind === 'heuristic' || id.includes('heuristic');
  const palette = isHeuristic ? HEURISTIC_PALETTE : PALETTES[index % PALETTES.length];

  const name = data.name || id;
  const lower = (name + ' ' + id).toLowerCase();

  let shortName = name.includes('/') ? name.split('/').slice(1).join('/') : name;
  let badge = data.provider || (isHeuristic ? 'Offline Heuristic' : 'LLM Juror');
  let params = isHeuristic ? 'Word-overlap / Domain Logic' : name;

  if (isHeuristic) {
    if (lower.includes('domain') || lower.includes('bestrap') || lower.includes('os')) {
      shortName = 'Domain Rubric Heuristic';
      badge = 'BeSTRaP / OS Domain Rule';
      params = 'CSE301 / CSE302 Domain Model';
    } else {
      shortName = 'Lexical Overlap Heuristic';
      badge = 'Offline Lexical Rule';
      params = 'Reference Scheme Keyword Overlap';
    }
  } else if (lower.includes('qwen2.5') || lower.includes('qwen-2.5') || lower.includes('qwen_2_5')) {
    shortName = 'Qwen 2.5 7B Instruct';
    badge = '70/30 Fine-Tuned';
    params = '7.2B Parameters • Free Access';
  } else if (lower.includes('phi-3.5') || lower.includes('phi_3_5')) {
    shortName = 'Phi-3.5 Mini';
    badge = 'Open MIT License';
    params = '3.8B Parameters • Reasoning Tuned';
  } else if (lower.includes('mistral-7b') || lower.includes('mistral_7b')) {
    shortName = 'Mistral 7B v0.3';
    badge = 'Apache 2.0 Open';
    params = '7.3B Parameters • Instruction Model';
  } else if (lower.includes('llora')) {
    shortName = 'LLoRA 7B Fine-Tuned';
    badge = 'BeSTRaP + OS LoRA';
    params = '7B LoRA Adapter • Academic Grader';
  } else if (lower.includes('llama-3.3-70b') || lower.includes('llama_3_3_70b')) {
    shortName = 'Llama 3.3 70B';
    badge = data.provider || 'Meta (via Groq)';
    params = '70B Parameters • High Reasoning';
  } else if (lower.includes('llama-3.1-8b') || lower.includes('llama_3_1_8b')) {
    shortName = 'Llama 3.1 8B';
    badge = data.provider || 'Meta (via Groq)';
    params = '8B Parameters • Fast Juror';
  } else if (lower.includes('gpt-4o-mini')) {
    shortName = 'GPT-4o Mini';
    badge = 'OpenAI';
    params = 'Fast Multimodal Juror';
  } else if (lower.includes('gpt-4o')) {
    shortName = 'GPT-4o';
    badge = 'OpenAI';
    params = 'Flagship Omni Juror';
  } else if (lower.includes('gemma')) {
    shortName = 'Gemma 2 9B';
    badge = 'Google DeepMind';
    params = '9B Parameters';
  }

  return {
    id,
    name,
    shortName,
    badge,
    params,
    ...palette,
  };
}
