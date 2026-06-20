# 🏗️ MOSO SRS Agent
### BMAD Method + Understand-Anything Pipeline

Hệ thống Agent tự động phân tích website **[MOSO.vn](https://moso.vn)** (PropTech Việt Nam), sinh tài liệu **SRS** chuẩn IEEE 830 và xây dựng **Knowledge Graph** tương tác.

---

## 📁 Cấu trúc dự án

```
moso-srs-agent/
├── agents/
│   ├── orchestrator.js        ← Điều phối toàn bộ pipeline
│   ├── anthropic_client.js    ← API client với web_search tool
│   ├── understand_agent.js    ← Understand-Anything: crawl & extract
│   ├── bmad_analyst.js        ← BMAD Analyst: business analysis
│   ├── bmad_architect.js      ← BMAD Architect: system design
│   ├── srs_generator.js       ← Sinh tài liệu SRS IEEE 830
│   └── kgraph_builder.js      ← Xây dựng Knowledge Graph
│
├── prompts/
│   ├── bmad_prompts.js        ← System prompts cho từng BMAD role
│   └── understand_prompt.js   ← Prompt cho Understand-Anything
│
├── ui/
│   └── index.html             ← Single-file React-like UI (D3 + marked.js)
│
├── output/                    ← Thư mục chứa SRS.md + KGraph.json
├── package.json
└── README.md
```

---

## 🔄 Kiến trúc Pipeline

```
                    ┌─────────────────────────────────────────────┐
                    │           MOSO SRS AGENT PIPELINE            │
                    └─────────────────────────────────────────────┘

  https://moso.vn
        │
        ▼
┌───────────────────┐     web_search tool
│  Understand-      │ ──────────────────────→  Claude API
│  Anything Agent   │ ←── FeatureMap JSON ───
│  (Phase 1)        │
│  • Crawl & Parse  │   Output:
│  • Extract        │   - 20-30 Features
│    Features,      │   - Entities
│    Entities,      │   - User Roles
│    User Flows     │   - Data Models
│  • Enrich NFRs    │   - API Endpoints
└─────────┬─────────┘
          │ FeatureMap
          ▼
┌───────────────────┐
│  BMAD Analyst     │ ──→ Claude API (multi-turn)
│  (Phase 2)        │
│  • Business ctx   │   Output:
│  • Stakeholders   │   - Business Context
│  • User Stories   │   - User Stories + ACs
│  • MoSCoW         │   - Epic Map
│  • Risk Analysis  │   - MoSCoW Prioritization
└─────────┬─────────┘   - Risk Register
          │ BusinessContext
          ▼
┌───────────────────┐
│  BMAD Architect   │ ──→ Claude API (multi-turn)
│  (Phase 3)        │
│  • Architecture   │   Output:
│    Design         │   - Components (8+ services)
│  • Data Schema    │   - DB Schema
│  • API Contract   │   - API Endpoints
│  • Sequence       │   - Sequence Diagrams
│    Diagrams       │   - Deployment Plan
└─────────┬─────────┘
          │ Architecture
          ▼
┌───────────────────┐
│  SRS Generator    │ ──→ Claude API (8000 tokens)
│  (Phase 4)        │
│  • IEEE 830       │   Output:
│    compliant      │   - Full SRS Markdown
│  • 10+ sections   │   - Downloadable .md
│  • All FRs        │
│  • All NFRs       │
└─────────┬─────────┘
          │ SRS Markdown
          ▼
┌───────────────────┐
│  Knowledge Graph  │ ──→ Claude API
│  Builder          │     + D3 Force Simulation
│  (Phase 5)        │
│  • Node extract   │   Output:
│  • Edge mapping   │   - 30+ Nodes
│  • Clustering     │   - 40+ Edges
│  • D3 Render      │   - Interactive Graph
└───────────────────┘   - Downloadable JSON
```

---

## 🧠 BMAD Method Integration

Theo [BMAD Method](https://github.com/bmad-code-org/bmad-method):

| Role | Phase | Nhiệm vụ |
|------|-------|----------|
| **Analyst** | Phase 2 | Business analysis, User Stories, MoSCoW |
| **Architect** | Phase 3 | System design, API contract, DB schema |
| **Developer** | (future) | Implementation tasks, PR templates |
| **QA** | (future) | Test cases từ Acceptance Criteria |

---

## 🔍 Understand-Anything Integration

Theo [Understand-Anything](https://github.com/Egonex-AI/Understand-Anything):

```
Website URL → web_search → Extract → Understand → Structure
                              ↓           ↓           ↓
                           Pages      Features     JSON
                           Sections   Entities     Schema
                           UI/UX      Flows        Graph
```

---

## 🚀 Chạy ứng dụng

### Option 1: UI (khuyến nghị)
```bash
# Mở ui/index.html trong trình duyệt
# Hoặc serve:
npx serve ui -p 3000
# Truy cập http://localhost:3000
```

### Option 2: Node.js (headless)
```bash
# Trong Node.js environment với ANTHROPIC_API_KEY
node src/main.js
```

---

## 📊 MOSO.VN — Tổng quan hệ thống được phân tích

| Thông tin | Chi tiết |
|-----------|---------|
| **Tên** | MOSO.VN (Move Soon) |
| **Loại** | PropTech — Real Estate Platform |
| **Ra mắt** | 30/01/2026 |
| **Trụ sở** | TP.HCM, Việt Nam |
| **Công nghệ** | AI + Blockchain + Proptech |
| **Sứ mệnh** | Minh bạch hóa giao dịch BĐS |
| **Điểm khác biệt** | 1 listing/property, xác thực địa chỉ thực |

### Features chính đã phát hiện:
- 🔍 Tìm kiếm BĐS theo địa chỉ & bản đồ tương tác
- ✅ Xác thực địa chỉ thực (chống tin ảo)
- 📊 Phân tích giá thị trường (AI/Big Data)
- ⛓️ Blockchain xác thực pháp lý
- 👥 Hệ sinh thái môi giới (Cộng đồng môi giới MOSO)
- 📱 Mobile App (iOS + Android)
- 🏢 Quản lý dự án mới
- 💰 Lịch sử giá & định giá tự động

---

## 📤 Output

Sau khi chạy, agent xuất:
- **`MOSO_SRS.md`** — Tài liệu SRS đầy đủ (~3000-5000 từ)
- **`MOSO_KnowledgeGraph.json`** — Graph data cho D3/Gephi/Neo4j

---

## 🛠️ Dependencies

- **Claude API** (claude-sonnet-4-6) — LLM backbone
- **web_search tool** — Thu thập dữ liệu thực từ web
- **D3.js v7** — Force-directed knowledge graph
- **marked.js** — Markdown rendering cho SRS

---

*Generated by MOSO SRS Agent — BMAD Method + Understand-Anything*
