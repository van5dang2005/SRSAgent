/**
 * Knowledge Graph Builder
 * 
 * Extracts:
 *   - Nodes: entities, features, actors, systems, concepts
 *   - Edges: relationships, dependencies, data flows
 * 
 * Output: Graph JSON compatible with D3 force simulation
 */

export class KGraphBuilder {
  constructor(client) {
    this.client = client;
  }

  async build({ features, businessContext, architecture, history = [] }) {
    const prompt = `
# Knowledge Graph Extraction

Từ toàn bộ dữ liệu phân tích hệ thống MOSO.vn, hãy xây dựng Knowledge Graph.

## Input Data
Features: ${JSON.stringify(features?.features?.slice(0, 25), null, 2)}
Entities: ${JSON.stringify(features?.entities, null, 2)}
User Roles: ${JSON.stringify(features?.userRoles, null, 2)}
Architecture Components: ${JSON.stringify(architecture?.components, null, 2)}
Data Models: ${JSON.stringify(features?.dataModels, null, 2)}
Business Context: ${JSON.stringify(businessContext?.businessContext, null, 2)}
Feature Dependencies: ${JSON.stringify(features?.featureDependencies, null, 2)}

## Yêu cầu

Tạo Knowledge Graph với:

### Nodes (các loại)
- Feature node (type: "feature", group: 1)
- Entity node (type: "entity", group: 2) 
- Actor/User Role node (type: "actor", group: 3)
- System Component node (type: "component", group: 4)
- Concept/Business node (type: "concept", group: 5)

### Edges (các loại quan hệ)
- "uses" — actor sử dụng feature
- "depends_on" — feature phụ thuộc feature khác
- "manages" — component quản lý entity
- "implements" — component implements feature
- "relates_to" — concept liên quan concept
- "has" — entity có entity con
- "flows_to" — data flow

Trả về JSON:
{
  "nodes": [
    {
      "id": "unique-id",
      "label": "Tên hiển thị",
      "type": "feature|entity|actor|component|concept",
      "group": 1,
      "description": "...",
      "priority": "High|Medium|Low",
      "metadata": {}
    }
  ],
  "edges": [
    {
      "id": "e-001",
      "source": "node-id",
      "target": "node-id",
      "relation": "uses|depends_on|manages|implements|relates_to|has|flows_to",
      "label": "...",
      "weight": 1,
      "directed": true
    }
  ],
  "clusters": [
    {
      "id": "cluster-1",
      "name": "...",
      "nodeIds": ["..."],
      "color": "#hex"
    }
  ],
  "metadata": {
    "totalNodes": 0,
    "totalEdges": 0,
    "density": 0,
    "centralNodes": ["..."]
  }
}`;

    const messages = [
      ...history.slice(-2),
      { role: 'user', content: prompt },
    ];

    const graphData = await this.client.completeJSON({
      system:    'Bạn là Knowledge Engineer. Chỉ trả về JSON hợp lệ cho Knowledge Graph.',
      messages,
      maxTokens: 4096,
    });

    // Post-process: ensure IDs are unique, add positioning hints
    return this._postProcess(graphData);
  }

  _postProcess(graph) {
    if (!graph?.nodes) return graph;

    // Deduplicate nodes by id
    const seen = new Set();
    graph.nodes = graph.nodes.filter(n => {
      if (seen.has(n.id)) return false;
      seen.add(n.id);
      return true;
    });

    // Remove edges referencing non-existent nodes
    const nodeIds = new Set(graph.nodes.map(n => n.id));
    graph.edges = (graph.edges || []).filter(
      e => nodeIds.has(e.source) && nodeIds.has(e.target)
    );

    // Compute metadata
    graph.metadata = {
      totalNodes: graph.nodes.length,
      totalEdges: graph.edges.length,
      density:    graph.edges.length / Math.max(1, graph.nodes.length),
      centralNodes: this._findCentralNodes(graph),
    };

    return graph;
  }

  _findCentralNodes(graph) {
    // Simple degree centrality
    const degree = {};
    for (const e of (graph.edges || [])) {
      degree[e.source] = (degree[e.source] || 0) + 1;
      degree[e.target] = (degree[e.target] || 0) + 1;
    }
    return Object.entries(degree)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id);
  }
}
