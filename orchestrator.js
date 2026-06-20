/**
 * MOSO SRS Agent - Orchestrator
 * Combines BMAD Method + Understand-Anything pipeline
 * 
 * BMAD (Business Model Analysis Design):
 *   - Analyst → Architect → Developer → QA flow
 *   - Each role has specialized prompts
 * 
 * Understand-Anything:
 *   - Crawl → Parse → Understand → Structure
 *   - Extracts features from any source
 */

import { BMADAnalyst }    from './bmad_analyst.js';
import { BMADArchitect }  from './bmad_architect.js';
import { UnderstandAgent } from './understand_agent.js';
import { SRSGenerator }   from './srs_generator.js';
import { KGraphBuilder }  from './kgraph_builder.js';
import { AnthropicClient } from './anthropic_client.js';

export class SRSOrchestrator {
  constructor(config = {}) {
    this.target   = config.target || 'https://moso.vn';
    this.model    = config.model || 'claude-sonnet-4-6';
    this.client   = new AnthropicClient(this.model);

    // BMAD roles
    this.analyst   = new BMADAnalyst(this.client);
    this.architect = new BMADArchitect(this.client);

    // Understand-Anything pipeline
    this.understand = new UnderstandAgent(this.client);

    // Output generators
    this.srsGen  = new SRSGenerator(this.client);
    this.kgraph  = new KGraphBuilder(this.client);

    this.state = {
      phase: 'idle',
      messages: [],         // full conversation history
      rawData: null,        // scraped/fetched data
      features: null,       // extracted features
      businessContext: null,// BMAD analyst output
      architecture: null,   // BMAD architect output
      srs: null,            // final SRS document
      graph: null,          // knowledge graph data
    };

    this.onProgress = config.onProgress || (() => {});
  }

  /**
   * Main pipeline: runs all phases sequentially
   */
  async run() {
    this.emit('start', { target: this.target });

    // Phase 1: Understand-Anything — fetch & parse target
    await this.phaseUnderstand();

    // Phase 2: BMAD Analyst — business context & requirements
    await this.phaseBMADAnalyst();

    // Phase 3: BMAD Architect — system design
    await this.phaseBMADArchitect();

    // Phase 4: SRS generation
    await this.phaseSRS();

    // Phase 5: Knowledge Graph extraction
    await this.phaseKGraph();

    this.emit('complete', {
      srs:   this.state.srs,
      graph: this.state.graph,
    });

    return {
      srs:      this.state.srs,
      graph:    this.state.graph,
      features: this.state.features,
    };
  }

  // ─── Phase 1: Understand ──────────────────────────────────────────────────
  async phaseUnderstand() {
    this.state.phase = 'understand';
    this.emit('phase', { phase: 'understand', label: '🔍 Understand-Anything: Phân tích website' });

    // Use web_search tool inside Claude API to crawl target
    const raw = await this.understand.crawlAndExtract(this.target);
    this.state.rawData  = raw.rawData;
    this.state.features = raw.features;

    // Store into conversation history as context
    this.state.messages.push({
      role: 'user',
      content: `Dữ liệu đã trích xuất từ ${this.target}:\n\n${JSON.stringify(raw.features, null, 2)}`,
    });
    this.state.messages.push({
      role: 'assistant',
      content: `Tôi đã phân tích xong ${this.target}. Tìm thấy ${raw.features.sections?.length || 0} sections, ${raw.features.userFlows?.length || 0} user flows, và ${raw.features.entities?.length || 0} entities chính.`,
    });

    this.emit('phase_done', { phase: 'understand', data: this.state.features });
  }

  // ─── Phase 2: BMAD Analyst ───────────────────────────────────────────────
  async phaseBMADAnalyst() {
    this.state.phase = 'analyst';
    this.emit('phase', { phase: 'analyst', label: '📊 BMAD Analyst: Phân tích nghiệp vụ' });

    const ctx = await this.analyst.analyze({
      features: this.state.features,
      history:  this.state.messages,
    });

    this.state.businessContext = ctx;
    this.state.messages.push({ role: 'user',      content: this.analyst.lastPrompt });
    this.state.messages.push({ role: 'assistant', content: JSON.stringify(ctx) });

    this.emit('phase_done', { phase: 'analyst', data: ctx });
  }

  // ─── Phase 3: BMAD Architect ─────────────────────────────────────────────
  async phaseBMADArchitect() {
    this.state.phase = 'architect';
    this.emit('phase', { phase: 'architect', label: '🏗️ BMAD Architect: Thiết kế hệ thống' });

    const arch = await this.architect.design({
      businessContext: this.state.businessContext,
      features:        this.state.features,
      history:         this.state.messages,
    });

    this.state.architecture = arch;
    this.state.messages.push({ role: 'user',      content: this.architect.lastPrompt });
    this.state.messages.push({ role: 'assistant', content: JSON.stringify(arch) });

    this.emit('phase_done', { phase: 'architect', data: arch });
  }

  // ─── Phase 4: SRS Generation ─────────────────────────────────────────────
  async phaseSRS() {
    this.state.phase = 'srs';
    this.emit('phase', { phase: 'srs', label: '📄 Tạo tài liệu SRS' });

    const srs = await this.srsGen.generate({
      target:          this.target,
      features:        this.state.features,
      businessContext: this.state.businessContext,
      architecture:    this.state.architecture,
      history:         this.state.messages,
    });

    this.state.srs = srs;
    this.emit('phase_done', { phase: 'srs', data: srs });
  }

  // ─── Phase 5: Knowledge Graph ────────────────────────────────────────────
  async phaseKGraph() {
    this.state.phase = 'kgraph';
    this.emit('phase', { phase: 'kgraph', label: '🕸️ Xây dựng Knowledge Graph' });

    const graph = await this.kgraph.build({
      features:        this.state.features,
      businessContext: this.state.businessContext,
      architecture:    this.state.architecture,
      history:         this.state.messages,
    });

    this.state.graph = graph;
    this.emit('phase_done', { phase: 'kgraph', data: graph });
  }

  emit(event, data) {
    this.onProgress({ event, ...data });
  }
}
