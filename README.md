# BriefReady — Plan Better. Build Smarter.

> **Philosophy:** *Clarity before code.*

BriefReady turns vague client project messages into clear, structured, human-reviewed project briefs—preserving the client's original wording, exposing ambiguities and scope risks, and never auto-assuming missing requirements.

## Project Structure

```text
briefready/
  package.json
  README.md
  client/
    .env.example
    index.html
    package.json
    vite.config.js
    src/
      assets/
      components/
      context/
      data/
      hooks/
      layouts/
      pages/
      services/
      styles/
      utils/
  server/
    .env.example
    package.json
    src/
      config/
      controllers/
      middleware/
      models/
      prompts/
      routes/
      schemas/
      services/ai/
      validators/
```

## Anonymous Device ID Note

BriefReady intentionally has **no login or user accounts**. On first visit, a random UUID v4 (`deviceId`) is generated and persisted in `localStorage`. In Phase 2+, it is sent via the `X-Device-Id` header so briefs are separated per browser—this is **data separation per browser, not authentication or security**.

## Running Locally (Phase 1)

1. Install dependencies:
   ```bash
   npm install --prefix client
   ```
2. Start the Vite dev server:
   ```bash
   npm run dev:client
   ```
3. Open `http://localhost:5173`.
