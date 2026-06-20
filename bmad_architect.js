/**
 * BMAD Architect Agent
 * 
 * Role: SA (Solution Architect) trong BMAD Method
 * Responsibilities:
 *   - Thiết kế kiến trúc hệ thống
 *   - Component diagram
 *   - Sequence diagrams cho use cases
 *   - Database schema design
 *   - API contract design
 *   - Infrastructure & deployment
 */

import { BMAD_ARCHITECT_SYSTEM } from '../prompts/bmad_prompts.js';

export class BMADArchitect {
  constructor(client) {
    this.client     = client;
    this.lastPrompt = '';
  }

  async design({ businessContext, features, history = [] }) {
    this.lastPrompt = this._buildPrompt(businessContext, features);

    const messages = [
      ...history,
      { role: 'user', content: this.lastPrompt },
    ];

    return this.client.completeJSON({
      system:    BMAD_ARCHITECT_SYSTEM,
      messages,
      maxTokens: 4096,
    });
  }

  _buildPrompt(businessContext, features) {
    return `
# BMAD ARCHITECT ROLE — System Design

Bạn là Solution Architect trong BMAD Method. Thiết kế kiến trúc kỹ thuật cho hệ thống:

## Business Context
${JSON.stringify(businessContext?.businessContext || {}, null, 2)}

## Features & Entities
${JSON.stringify({
  features:   features?.features?.slice(0, 20),
  entities:   features?.entities,
  dataModels: features?.dataModels,
}, null, 2)}

## Nhiệm vụ

### 1. High-Level Architecture
Đề xuất kiến trúc tổng thể (microservices/monolith/hybrid).

### 2. Component Design
Các services/modules chính và trách nhiệm.

### 3. Data Architecture
Schema, relationships, indexing strategy.

### 4. API Design
RESTful endpoints với contract.

### 5. Security Architecture
Authentication, authorization, data protection.

### 6. Scalability & Performance
Caching, CDN, load balancing strategy.

Trả về JSON:
{
  "architectureStyle": "Microservices|Monolith|Hybrid",
  "architectureDecision": "...",
  "components": [
    {
      "id": "C-01",
      "name": "...",
      "type": "Frontend|Backend|Service|Database|Cache|Queue",
      "technology": "...",
      "responsibilities": ["..."],
      "dependencies": ["C-xx"],
      "apis": ["..."]
    }
  ],
  "dataArchitecture": {
    "primaryDatabase": "...",
    "schema": [
      {
        "table": "...",
        "fields": [
          { "name": "...", "type": "...", "pk": false, "fk": null, "indexed": true }
        ],
        "relations": [{ "type": "1:N|N:M|1:1", "target": "..." }]
      }
    ],
    "cacheStrategy": "...",
    "searchEngine": "..."
  },
  "apiDesign": {
    "style": "REST|GraphQL|gRPC",
    "versioning": "...",
    "authentication": "JWT|OAuth2|API_KEY",
    "endpoints": [
      {
        "id": "API-01",
        "method": "GET|POST|PUT|DELETE|PATCH",
        "path": "...",
        "description": "...",
        "request":  { "params": {}, "body": {} },
        "response": { "200": {}, "400": {}, "401": {} },
        "auth": true,
        "rateLimit": "100/min"
      }
    ]
  },
  "securityArchitecture": {
    "authentication": "...",
    "authorization": "RBAC|ABAC",
    "encryption": "...",
    "compliance": ["..."]
  },
  "deploymentArchitecture": {
    "cloud": "AWS|GCP|Azure|VPS",
    "containerization": "Docker|K8s",
    "cicd": "...",
    "environments": ["dev", "staging", "production"],
    "monitoring": ["..."]
  },
  "sequenceDiagrams": [
    {
      "useCase": "...",
      "actors": ["..."],
      "steps": [
        { "from": "...", "to": "...", "action": "...", "isAsync": false }
      ]
    }
  ],
  "technicalDebt": ["..."],
  "estimations": {
    "teamSize": 0,
    "sprintCount": 0,
    "totalWeeks": 0,
    "complexity": "Low|Medium|High"
  }
}`;
  }
}
