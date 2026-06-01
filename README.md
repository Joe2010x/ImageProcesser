# 建筑分析器 (Building Analyzer)

一个基于Next.js的全栈Web应用，使用AI视觉模型分析建筑图片并提取结构化信息。

## 功能特性

- 🖼️ **图片上传**: 支持拖拽或点击上传建筑图片（JPG、PNG、WebP格式）
- 🤖 **AI分析**: 使用OpenRouter API的视觉模型自动识别建筑特征
- 📝 **指令处理**: 根据用户指令提取特定信息
- 📊 **结构化输出**: 结果以JSON格式呈现，支持复制和下载
- 🎨 **现代UI**: 使用Tailwind CSS构建的响应式界面

## 技术栈

- **前端**: Next.js 14 (App Router), React, TypeScript
- **UI**: Tailwind CSS
- **AI服务**: OpenRouter API
- **模型**: 
  - 视觉模型: GPT-4 Vision (默认)
  - 语言模型: GPT-4 Turbo (默认)

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.local.example` 文件并填写您的OpenRouter API密钥：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件：

```env
OPENROUTER_API_KEY=your_api_key_here
OPENROUTER_SITE_URL=http://localhost:3000
OPENROUTER_SITE_NAME=Building Analyzer
```

> **获取API密钥**: 访问 [OpenRouter](https://openrouter.ai) 注册并获取API密钥

### 3. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用

## 使用方法

### 1. 上传图片
- 点击上传区域或拖拽图片到指定区域
- 系统会自动开始分析图片

### 2. 查看分析结果
- 分析完成后，右侧会显示识别到的建筑特征
- 包括：位置、建筑类型、屋顶、地下室、烟囱、地板、瓷砖、管道、保温层等

### 3. 输入指令提取信息
- 使用预设指令快速提取特定信息
- 或输入自定义指令
- 结果以JSON格式显示

### 4. 导出结果
- 点击"复制JSON"按钮复制到剪贴板
- 点击"下载JSON"按钮保存为文件

## 项目结构

```
building-analyzer/
├── app/
│   ├── api/
│   │   ├── analyze-image/          # 图片分析API
│   │   └── process-instruction/    # 指令处理API
│   ├── layout.tsx
│   └── page.tsx                    # 主页面
├── components/
│   ├── ImageUploader.tsx           # 图片上传组件
│   ├── InstructionInput.tsx        # 指令输入组件
│   └── ResultDisplay.tsx           # 结果显示组件
├── lib/
│   ├── openrouter.ts               # OpenRouter API封装
│   └── utils.ts                    # 工具函数
├── types/
│   └── index.ts                    # TypeScript类型定义
├── .env.local                      # 环境变量
└── README.md
```

## API端点

### POST /api/analyze-image
分析建筑图片

**请求体:**
```json
{
  "image": "base64_encoded_image",
  "format": "jpeg"
}
```

**响应:**
```json
{
  "success": true,
  "analysis": {
    "location": "识别的地点",
    "buildingType": "建筑类型",
    "features": {
      "roof": { "present": true, "type": "...", "material": "..." },
      ...
    }
  }
}
```

### POST /api/process-instruction
根据指令提取信息

**请求体:**
```json
{
  "instruction": "提取所有屋顶信息",
  "imageAnalysis": { ... }
}
```

**响应:**
```json
{
  "success": true,
  "result": { ... }
}
```

## 自定义配置

### 更改AI模型

在 `.env.local` 中指定模型：

```env
# 视觉模型 (用于图片分析)
OPENROUTER_VISION_MODEL=anthropic/claude-3-opus

# 语言模型 (用于指令处理)
OPENROUTER_LANGUAGE_MODEL=anthropic/claude-3-sonnet
```

可用的模型列表请访问 [OpenRouter Models](https://openrouter.ai/models)

## 生产环境部署

### 构建应用

```bash
npm run build
```

### 启动生产服务器

```bash
npm start
```

### 部署到Vercel

1. 安装Vercel CLI:
```bash
npm i -g vercel
```

2. 部署:
```bash
vercel
```

3. 在Vercel控制面板中设置环境变量

## 注意事项

1. **图片大小限制**: 最大10MB
2. **API调用费用**: OpenRouter API调用会产生费用，请注意控制使用量
3. **分析时间**: 图片分析可能需要10-30秒，请耐心等待
4. **准确性**: AI分析结果可能存在误差，建议人工复核重要信息

## 许可证

MIT License

## 支持

如有问题或建议，请提交Issue。