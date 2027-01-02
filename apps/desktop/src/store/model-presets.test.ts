import { beforeEach, describe, expect, it, vi } from 'vitest'

import { $modelPresets, applyModelPreset, getModelPreset, setModelPreset } from './model-presets'
import { notifyError } from './notifications'
import {
  $currentFastMode,
  $currentReasoningEffort,
  $currentServiceTier,
  setCurrentFastMode,
  setCurrentReasoningEffort,
  setCurrentServiceTier
} from './session'

vi.mock('./notifications', () => ({ notify: vi.fn(), notifyError: vi.fn() }))

describe('model presets', () => {
  beforeEach(() => {
    $modelPresets.set({})
    setCurrentFastMode(false)
    setCurrentReasoningEffort('')
    setCurrentServiceTier('')
  })

  it('round-trips a preset and merges patches without dropping prior fields', () => {
    setModelPreset('anthropic', 'claude-opus-4-8', { effort: 'high' })
    setModelPreset('anthropic', 'claude-opus-4-8', { fast: true })

    expect(getModelPreset('anthropic', 'claude-opus-4-8')).toEqual({
      effort: 'high',
      fast: true,
      serviceTier: 'priority'
    })
  })

  it('returns an empty preset for unknown models', () => {
    expect(getModelPreset('x', 'y')).toEqual({})
  })

  it('keeps Ultrafast distinct and a later legacy Fast edit selects priority', async () => {
    const calls: unknown[] = []

    const request = async <T>(method: string, params?: Record<string, unknown>) => {
      calls.push({ method, params })

      return {} as T
    }

    setModelPreset('openai-codex', 'gpt-6-astra', { serviceTier: 'ultrafast', effort: 'ultra' })
    await applyModelPreset(getModelPreset('openai-codex', 'gpt-6-astra'), {
      failMessage: 'failed',
      request,
      sessionId: 'session-a'
    })
    expect($currentServiceTier.get()).toBe('ultrafast')
    expect(calls).toContainEqual({
      method: 'config.set',
      params: { key: 'fast', session_id: 'session-a', value: 'ultrafast' }
    })
    setModelPreset('openai-codex', 'gpt-6-astra', { fast: true })
    expect(getModelPreset('openai-codex', 'gpt-6-astra')).toEqual({
      effort: 'ultra',
      fast: true,
      serviceTier: 'priority'
    })
    await applyModelPreset({ serviceTier: 'normal' }, { failMessage: 'failed', request, sessionId: null })
    expect($currentServiceTier.get()).toBe('normal')
    expect($currentFastMode.get()).toBe(false)
  })

  it('pushes only the provided dimensions to the gateway', async () => {
    const calls: { method: string; params?: Record<string, unknown> }[] = []

    const request = async <T>(method: string, params?: Record<string, unknown>) => {
      calls.push({ method, params })

      return {} as T
    }

    await applyModelPreset({ effort: 'high' }, { failMessage: 'x', request, sessionId: 's1' })
    await applyModelPreset({}, { failMessage: 'x', request, sessionId: 's1' })

    expect(calls).toEqual([{ method: 'config.set', params: { key: 'reasoning', session_id: 's1', value: 'high' } }])
  })

  // #137378: the gateway refuses an empty level; its word for "no level of its own" is `reset`.
  it('unpins a live chat with the gateway reset and forgets the remembered level', async () => {
    const calls: { method: string; params?: Record<string, unknown> }[] = []

    const request = async <T>(method: string, params?: Record<string, unknown>) => {
      calls.push({ method, params })

      return { value: params?.value } as T
    }

    setModelPreset('deepseek', 'deepseek-flash', { effort: 'high', fast: true })
    await applyModelPreset({ effort: 'high' }, { failMessage: 'x', request, sessionId: 's1' })
    setModelPreset('deepseek', 'deepseek-flash', { effort: '' })
    await applyModelPreset({ effort: '' }, { failMessage: 'x', request, sessionId: 's1' })

    expect(calls.map(call => call.params?.value)).toEqual(['high', 'reset'])
    expect($currentReasoningEffort.get()).toBe('')
    // Absent, not '': a later pick of this model follows its default like a row never edited.
    expect('effort' in JSON.parse(JSON.stringify(getModelPreset('deepseek', 'deepseek-flash')))).toBe(false)
    expect(getModelPreset('deepseek', 'deepseek-flash').fast).toBe(true)
  })

  it('takes the level back when the gateway refuses the unpin', async () => {
    const request = async <T>(_method: string, params?: Record<string, unknown>) => {
      if (params?.value === 'reset') {
        throw new Error('unknown reasoning value: reset')
      }

      return {} as T
    }

    await applyModelPreset({ effort: 'high' }, { failMessage: 'x', request, sessionId: 's1' })
    await applyModelPreset({ effort: '' }, { failMessage: 'x', request, sessionId: 's1' })

    expect($currentReasoningEffort.get()).toBe('high')
    expect(notifyError).toHaveBeenCalledTimes(1)
  })

  it('sends nothing when a model with no default is picked on a chat that has no level', async () => {
    const calls: unknown[] = []

    const request = async <T>(method: string, params?: Record<string, unknown>) => {
      calls.push({ method, params })

      return {} as T
    }

    await applyModelPreset({ effort: '' }, { failMessage: 'x', inheritEffort: true, request, sessionId: 's1' })
    expect(calls).toEqual([])

    // A chat that holds a level gives it back.
    setCurrentReasoningEffort('high')
    await applyModelPreset({ effort: '' }, { failMessage: 'x', inheritEffort: true, request, sessionId: 's1' })
    expect(calls).toEqual([{ method: 'config.set', params: { key: 'reasoning', session_id: 's1', value: 'reset' } }])
  })

  it('applies a fresh-draft preset locally without mutating gateway config', async () => {
    const calls: { method: string; params?: Record<string, unknown> }[] = []

    const request = async <T>(method: string, params?: Record<string, unknown>) => {
      calls.push({ method, params })

      return {} as T
    }

    await applyModelPreset({ effort: 'high', fast: true }, { failMessage: 'x', request, sessionId: null })

    expect($currentReasoningEffort.get()).toBe('high')
    expect($currentFastMode.get()).toBe(true)
    expect(calls).toEqual([])
  })
})
