/**
 * BMAD Analyst Agent
 * 
 * Role: BA (Business Analyst) trong BMAD Method
 * Responsibilities:
 *   - Phân tích business model
 *   - Xác định stakeholders
 *   - Phân loại & ưu tiên requirements
 *   - Viết User Stories + Acceptance Criteria
 *   - Phân tích competitive landscape
 */

import { BMAD_ANALYST_SYSTEM } from '../prompts/bmad_prompts.js';

export class BMADAnalyst {
  constructor(client) {
    this.client     = client;
    this.lastPrompt = '';
  }

  async analyze({ features, history = [] }) {
    this.lastPrompt = this._buildPrompt(features);

    const messages = [
      ...history,
      { role: 'user', content: this.lastPrompt },
    ];

    const result = await this.client.completeJSON({
      system:    BMAD_ANALYST_SYSTEM,
      messages,
      maxTokens: 4096,
    });

    return result;
  }

  _buildPrompt(features) {
    return `
# BMAD ANALYST ROLE — Business Context Analysis

Bạn là BA trong phương pháp BMAD. Hãy phân tích toàn diện dựa trên features đã extract:

## Input Features
${JSON.stringify(features, null, 2)}

## Nhiệm vụ của bạn

### 1. Business Context
Phân tích business model, value proposition, và competitive advantage.

### 2. Stakeholder Map
Xác định tất cả stakeholders và nhu cầu của họ.

### 3. User Stories
Viết User Stories theo format: "As a [role], I want [action] so that [benefit]"
Kèm Acceptance Criteria (Given/When/Then).

### 4. Requirements Prioritization
Sử dụng MoSCoW: Must Have, Should Have, Could Have, Won't Have.

### 5. Risk Analysis
Xác định rủi ro kỹ thuật và nghiệp vụ.

Trả về JSON:
{
  "businessContext": {
    "vision": "...",
    "mission": "...",
    "valueProposition": "...",
    "businessModel": "...",
    "revenueStreams": ["..."],
    "competitiveAdvantages": ["..."],
    "marketContext": "..."
  },
  "stakeholders": [
    {
      "name": "...",
      "type": "Primary|Secondary|External",
      "goals": ["..."],
      "painPoints": ["..."],
      "successMetrics": ["..."]
    }
  ],
  "userStories": [
    {
      "id": "US-001",
      "role": "...",
      "action": "...",
      "benefit": "...",
      "priority": "Must|Should|Could|Wont",
      "storyPoints": 3,
      "acceptanceCriteria": [
        { "given": "...", "when": "...", "then": "..." }
      ],
      "featureRef": "F-xx"
    }
  ],
  "epicMap": [
    {
      "epicId": "E-01",
      "name": "...",
      "description": "...",
      "userStoryIds": ["US-001", "US-002"],
      "businessValue": "High|Medium|Low"
    }
  ],
  "moscowPrioritization": {
    "mustHave":   ["F-xx"],
    "shouldHave": ["F-xx"],
    "couldHave":  ["F-xx"],
    "wontHave":   ["F-xx"]
  },
  "risks": [
    {
      "id": "R-01",
      "category": "Technical|Business|Legal|Security",
      "description": "...",
      "probability": "High|Medium|Low",
      "impact":      "High|Medium|Low",
      "mitigation":  "..."
    }
  ],
  "successMetrics": [
    { "metric": "...", "target": "...", "measurement": "..." }
  ]
}`;
  }
}
