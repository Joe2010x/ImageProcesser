# Building Analyzer

A full-stack Next.js web application that uses AI vision models to analyze building images and extract structured information.

## Features

- 🖼️ **Image Upload**: Drag-and-drop or click to upload building images (JPG, PNG, WebP)
- 🤖 **AI Analysis**: Automatically identifies building features using OpenRouter API vision models
- 📝 **Instruction Processing**: Extract specific information based on user-defined instructions
- 📊 **Structured Output**: Results presented in JSON format with copy and download support
- 🎨 **Modern UI**: Responsive interface built with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **UI**: Tailwind CSS
- **AI Service**: OpenRouter API
- **Models**:
  - Vision model: GPT-4 Vision (default)
  - Language model: GPT-4 Turbo (default)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.local.example` and fill in your OpenRouter API key:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
OPENROUTER_API_KEY=your_api_key_here
OPENROUTER_SITE_URL=http://localhost:3000
OPENROUTER_SITE_NAME=Building Analyzer
```

> **Get an API key**: Sign up at [OpenRouter](https://openrouter.ai) to obtain your API key.

### 3. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Docker

This API is configured to be fully Docker-ready out-of-the-box using Next.js standalone output.

### Build the Docker Image

```bash
docker build -t building-analyzer-api .
```

### Run the Docker Container

Make sure you pass in the required OpenRouter API key. Replace `your_api_key_here` with your actual key.

```bash
docker run -p 3000:3000 -e NEXT_PUBLIC_OPENROUTER_API_KEY="your_api_key_here" building-analyzer-api
```

The AI image processing API will then be available on `http://localhost:3000`.

## Usage

### 1. Upload an Image
- Click the upload area or drag an image into it
- Analysis will start automatically

### 2. View Analysis Results
- Once complete, detected building features appear on the right
- Includes: location, building type, roof, basement, chimney, floors, tiles, plumbing, insulation, and more

### 3. Enter Instructions to Extract Information
- Use preset instructions to quickly pull specific data
- Or enter a custom instruction
- Results are displayed in JSON format

### 4. Export Results
- Click **Copy JSON** to copy to clipboard
- Click **Download JSON** to save as a file

## Project Structure

```
building-analyzer/
├── app/
│   ├── api/
│   │   ├── analyze-image/          # Image analysis API
│   │   └── process-instruction/    # Instruction processing API
│   ├── layout.tsx
│   └── page.tsx                    # Main page
├── components/
│   ├── ImageUploader.tsx           # Image upload component
│   ├── InstructionInput.tsx        # Instruction input component
│   └── ResultDisplay.tsx           # Result display component
├── lib/
│   ├── openrouter.ts               # OpenRouter API wrapper
│   └── utils.ts                    # Utility functions
├── types/
│   └── index.ts                    # TypeScript type definitions
├── .env.local                      # Environment variables
└── README.md
```

## API Endpoints

### POST /api/analyze-image
Analyzes a building image.

**Request body:**
```json
{
  "image": "base64_encoded_image",
  "format": "jpeg",
  "customInstructions": "Optional: Identify whether the building is suitable for solar panels based on the roof structure.",
  "jsonSchema": { 
     "canInstallSolar": true,
     "roofPitch": "..."
  }
}
```

*Note: `customInstructions` and `jsonSchema` are optional. If provided, they override the default inspection parameters and coerce the AI model output into the specified JSON structure.*

**Response:**
```json
{
  "success": true,
  "analysis": {
    "location": "detected location",
    "buildingType": "building type",
    "features": {
      "roof": { "present": true, "type": "...", "material": "..." },
      ...
    }
  }
}
```

### POST /api/process-instruction
Extracts information based on an instruction.

**Request body:**
```json
{
  "instruction": "Extract all roof information",
  "imageAnalysis": { ... }
}
```

**Response:**
```json
{
  "success": true,
  "result": { ... }
}
```

## Custom Configuration

### Change AI Models

Specify models in `.env.local`:

```env
# Vision model (used for image analysis)
OPENROUTER_VISION_MODEL=anthropic/claude-3-opus

# Language model (used for instruction processing)
OPENROUTER_LANGUAGE_MODEL=anthropic/claude-3-sonnet
```

See the full list of available models at [OpenRouter Models](https://openrouter.ai/models).

## Deployment

### Build the Application

```bash
npm run build
```

### Start the Production Server

```bash
npm start
```

### Deploy to Vercel

1. Install the Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in the Vercel dashboard.

## Notes

1. **Image size limit**: Maximum 10 MB
2. **API costs**: OpenRouter API calls incur charges — monitor your usage
3. **Analysis time**: Image analysis may take 10–30 seconds
4. **Accuracy**: AI results may contain errors; manually verify critical information

## License

MIT License

## Support

For questions or suggestions, please open an issue.