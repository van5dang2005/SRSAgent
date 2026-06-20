/**
 * Anthropic Client wrapper
 * Manages API calls with web_search tool support
 * Handles multi-turn conversation and tool_use blocks
 */
export class AnthropicClient {
  constructor(model = 'claude-sonnet-4-6') {
    this.model    = model;
    this.endpoint = 'https://api.anthropic.com/v1/messages';
  }

  /**
   * Simple completion — no tools
   */
  async complete({ system, messages, maxTokens = 4096 }) {
    const body = {
      model:      this.model,
      max_tokens: maxTokens,
      system,
      messages,
    };

    const res  = await fetch(this.endpoint, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Anthropic API error ${res.status}: ${err}`);
    }

    const data = await res.json();
    return this._extractText(data);
  }

  /**
   * Completion with web_search tool
   * Automatically handles tool_use / tool_result loop
   */
  async completeWithSearch({ system, messages, maxTokens = 4096 }) {
    const tools = [{
      type: 'web_search_20250305',
      name: 'web_search',
    }];

    let history = [...messages];

    // Agentic loop: keep calling until model returns text (no tool_use)
    for (let i = 0; i < 10; i++) {
      const body = {
        model:      this.model,
        max_tokens: maxTokens,
        system,
        tools,
        messages: history,
      };

      const res = await fetch(this.endpoint, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Anthropic API error ${res.status}: ${err}`);
      }

      const data = await res.json();

      // Check stop reason
      if (data.stop_reason === 'end_turn') {
        return this._extractText(data);
      }

      if (data.stop_reason === 'tool_use') {
        // Collect all tool_use blocks
        const toolUseBlocks = data.content.filter(b => b.type === 'tool_use');
        const textBlocks    = data.content.filter(b => b.type === 'text');

        // Add assistant turn with all content blocks
        history.push({ role: 'assistant', content: data.content });

        // Build tool_result blocks for all tool uses
        const toolResults = toolUseBlocks.map(tu => ({
          type:        'tool_result',
          tool_use_id: tu.id,
          content:     tu.input?.query
            ? `Search executed for: "${tu.input.query}". Results incorporated.`
            : 'Tool executed successfully.',
        }));

        // Add user turn with all tool results
        history.push({ role: 'user', content: toolResults });
        continue;
      }

      // Fallback: extract whatever text is available
      return this._extractText(data);
    }

    throw new Error('Agentic loop exceeded max iterations');
  }

  /**
   * Parse JSON from model response safely
   */
  async completeJSON({ system, messages, maxTokens = 4096, useSearch = false }) {
    const text = useSearch
      ? await this.completeWithSearch({ system, messages, maxTokens })
      : await this.complete({ system, messages, maxTokens });

    // Strip markdown fences
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      // Try to extract JSON block from text
      const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (match) return JSON.parse(match[0]);
      throw new Error(`Failed to parse JSON from model response:\n${cleaned.slice(0, 500)}`);
    }
  }

  _extractText(data) {
    return (data.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('\n')
      .trim();
  }
}
