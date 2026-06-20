/**
 * SRS Generator
 * Produces IEEE 830-compliant Software Requirements Specification
 * 
 * Output format: Structured markdown with all SRS sections
 */

export class SRSGenerator {
  constructor(client) {
    this.client = client;
  }

  async generate({ target, features, businessContext, architecture, history = [] }) {
    const systemPrompt = `Bạn là Technical Writer chuyên viết tài liệu SRS chuẩn IEEE 830.
Viết tài liệu đầy đủ, chuyên nghiệp bằng tiếng Việt (technical terms có thể giữ tiếng Anh).
Không bỏ sót bất kỳ phần nào. Trả về markdown thuần túy.`;

    const userPrompt = `
# Tạo tài liệu SRS cho ${target}

Dựa trên dữ liệu phân tích:

## Features
${JSON.stringify(features?.features?.slice(0, 30), null, 2)}

## Business Context
${JSON.stringify(businessContext?.businessContext, null, 2)}

## Stakeholders
${JSON.stringify(businessContext?.stakeholders, null, 2)}

## User Stories
${JSON.stringify(businessContext?.userStories?.slice(0, 15), null, 2)}

## Architecture
${JSON.stringify(architecture?.components, null, 2)}

## Data Architecture
${JSON.stringify(architecture?.dataArchitecture, null, 2)}

## API Design
${JSON.stringify(architecture?.apiDesign?.endpoints?.slice(0, 20), null, 2)}

## NFRs
${JSON.stringify(features?.nfrs, null, 2)}

## Risks
${JSON.stringify(businessContext?.risks, null, 2)}

---

Hãy tạo tài liệu SRS hoàn chỉnh với CÁC PHẦN SAU (IEEE 830):

# Software Requirements Specification
# ${target.replace('https://', '').toUpperCase()}

## 1. Giới thiệu
### 1.1 Mục đích
### 1.2 Phạm vi sản phẩm
### 1.3 Định nghĩa & Từ viết tắt
### 1.4 Tài liệu tham chiếu
### 1.5 Tổng quan tài liệu

## 2. Mô tả tổng quan
### 2.1 Góc nhìn sản phẩm
### 2.2 Chức năng sản phẩm
### 2.3 Đặc điểm người dùng
### 2.4 Ràng buộc tổng quan
### 2.5 Giả định và phụ thuộc

## 3. Yêu cầu chức năng (Functional Requirements)
[Mỗi feature có: ID, Tên, Mô tả, Đầu vào, Đầu ra, Quy trình, Ngoại lệ]

## 4. Yêu cầu phi chức năng (Non-Functional Requirements)
### 4.1 Hiệu năng
### 4.2 Bảo mật
### 4.3 Khả năng mở rộng
### 4.4 Khả năng sử dụng (Usability)
### 4.5 Độ tin cậy & Tính sẵn sàng

## 5. Kiến trúc hệ thống
### 5.1 Kiến trúc tổng thể
### 5.2 Các thành phần
### 5.3 Data Architecture
### 5.4 API Specification

## 6. Mô hình dữ liệu
[Schema và ER Diagram mô tả bằng text]

## 7. User Stories & Acceptance Criteria
[Tất cả user stories với Given/When/Then]

## 8. Ưu tiên yêu cầu (MoSCoW)

## 9. Phân tích rủi ro

## 10. Ước tính & Kế hoạch phát triển
### 10.1 Story Points
### 10.2 Sprint Planning (đề xuất)
### 10.3 Team structure

## Appendix
### A. Glossary
### B. Use Case Diagrams (mô tả text)`;

    const messages = [
      ...history.slice(-4), // last 4 for context (token limit)
      { role: 'user', content: userPrompt },
    ];

    const srsMarkdown = await this.client.complete({
      system:    systemPrompt,
      messages,
      maxTokens: 8000,
    });

    return {
      markdown: srsMarkdown,
      metadata: {
        generatedAt:  new Date().toISOString(),
        target,
        version:      '1.0.0',
        totalFeatures: features?.features?.length || 0,
        totalStories:  businessContext?.userStories?.length || 0,
      },
    };
  }
}
