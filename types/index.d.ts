/**
 * Type definitions for AI Dubber Platform
 */

// MiniMax TTS types
export interface TTSOptions {
  speed?: number;
  pitch?: number;
  volume?: number;
  emotion?: string;
}

export interface TTSResult {
  success: boolean;
  audio: string;
  mimeType: string;
  requestId: string;
  size: number;
  duration: number;
  provider: string;
  model: string;
  voice_id: string;
  sample_rate: number;
  format: string;
  usage_characters: number;
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  description: string;
  provider: string;
}

export interface EmotionOption {
  id: string;
  name: string;
  description: string;
}

export interface BatchItem {
  text: string;
  voiceId: string;
  options?: TTSOptions;
}

// Module declarations
declare module 'textProcessor' {
  export function process(text: string, options: any): string;
}