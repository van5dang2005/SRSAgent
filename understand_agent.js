/**
 * Understand-Anything Agent
 * 
 * Inspired by: https://github.com/Egonex-AI/Understand-Anything
 * 
 * Pipeline:
 *   1. Web search to collect public info about the target
 *   2. Structure extraction (pages, sections, entities, flows)
 *   3. Feature clustering
 *   4. Return structured FeatureMap
 */

import { UNDERSTAND_SYSTEM_PROMPT } from '../prompts/understand_prompt.js';

export class UnderstandAgent {
  constructor(client) {
    this.client = client;
  }

  async crawlAndExtract(targetUrl) {
    const domain = new URL(targetUrl).hostname;

    // Step 1: Use web_search to gather info
    const searchPrompt = `
Tôi cần phân tích hệ thống website: ${targetUrl} (domain: ${domain}).

Hãy tìm kiếm thông tin chi tiết về:
1. Các tính năng chính của website
2. Luồng người dùng (user flows)
3. Các thực thể nghiệp vụ (entities)
4. Kiến trúc kỹ thuật
5. Các màn hình/trang chính
6. Roles người dùng

Sau khi tìm kiếm, trả về JSON với cấu trúc:
{
  "domain": "${domain}",
  "platform_type": "...",
  "business_model": "...",
  "sections": [{"name":"...", "description":"...", "url_pattern":"..."}],
  "userRoles": [{"role":"...", "description":"...", "capabilities":["..."]}],
  "entities": [{"name":"...", "type":"...", "attributes":["..."], "relations":["..."]}],
  "userFlows": [{"name":"...", "actor":"...", "steps":["..."], "outcome":"..."}],
  "features": [{"id":"F-xx", "name":"...", "category":"...", "priority":"High|Medium|Low", "description":"..."}],
  "technicalStack": {"frontend":"...", "backend":"...", "infrastructure":"..."},
  "integrations": ["..."],
  "constraints": ["..."]
}

Chỉ trả về JSON, không có text ngoài.`;

    const featureMap = await this.client.completeJSON({
      system:    UNDERSTAND_SYSTEM_PROMPT,
      messages:  [{ role: 'user', content: searchPrompt }],
      maxTokens: 4096,
      useSearch: true,   // enable web_search tool
    });

    // Step 2: Enrich with deeper feature analysis
    const enriched = await this._enrichFeatures(targetUrl, featureMap);

    return {
      rawData:  featureMap,
      features: enriched,
    };
  }

  async _enrichFeatures(targetUrl, featureMap) {
    const enrichPrompt = `
Dựa trên dữ liệu đã thu thập về ${targetUrl}:
${JSON.stringify(featureMap, null, 2)}

Hãy làm phong phú thêm bằng cách bổ sung:
1. NFRs (Non-Functional Requirements): performance, security, scalability
2. Feature dependencies (feature X phụ thuộc feature Y)
3. Business rules cho từng feature
4. Data models chính
5. API endpoints ước tính
6. Pain points hiện tại của hệ thống

Trả về JSON với cấu trúc:
{
  ...originalData,
  "nfrs": [{"category":"Performance|Security|Scalability|UX", "requirement":"...", "metric":"..."}],
  "featureDependencies": [{"from":"F-xx", "to":"F-yy", "type":"depends_on|extends|uses"}],
  "businessRules": [{"featureId":"F-xx", "rule":"..."}],
  "dataModels": [{"name":"...", "fields":[{"name":"...", "type":"...", "required":true}]}],
  "apiEndpoints": [{"method":"GET|POST|PUT|DELETE", "path":"...", "description":"...", "auth":true}],
  "painPoints": ["..."]
}`;

    return this.client.completeJSON({
      system:   'Bạn là chuyên gia phân tích hệ thống PropTech. Chỉ trả về JSON hợp lệ.',
      messages: [{ role: 'user', content: enrichPrompt }],
      maxTokens: 4096,
    });
  }
}
