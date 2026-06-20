# Chef Gemini 🍳

Chef Gemini is a modern React web application built with Vite that suggests customized culinary recipes based on the ingredients you have on hand. It leverages the **Google Gemini API** to generate creative recipes, with built-in model fallbacks and offline-friendly mock support.

---

## ✨ Features

- **Dynamic Ingredient Tracking**: Add and manage ingredients dynamically in a clean, user-friendly list.
- **Intelligent Recipe Generation**: Automatically requests a tailored recipe suggestion from Google Gemini when you have enough ingredients on hand.
- **Smart Model Failover**: Automatically cycles through multiple Gemini models (`gemini-2.5-flash`, `gemini-1.5-flash`, and `gemini-1.5-pro`) if a model is rate-limited, overloaded, or experiencing transient quota issues.
- **Zero-Config Fallback Mode**: Even without a Gemini API key configured, the app falls back to generating a beautiful interactive mock recipe dynamically based on your ingredients so you can test the UI instantly.
- **Markdown Rendering**: Renders the generated recipe dynamically with rich markdown styling (headers, bold text, bulleted ingredients, numbered steps).
- **Smooth Page Scrolling**: Automatically and smoothly scrolls down to the suggested recipe section once generated.

---

## 🛠️ Tech Stack

- **Frontend Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 6](https://vite.dev/)
- **AI Integration**: [Google Gemini Developer API](https://ai.google.dev/) (Generative Language API)
- **Markdown Parser**: [React Markdown](https://github.com/remarkjs/react-markdown)
- **Styling**: Vanilla CSS with custom modern typography and layouts

---

## 🚀 Getting Started

Follow these steps to get a local copy of Chef Gemini up and running.

### 1. Prerequisites

Make sure you have **Node.js** (v18 or higher recommended) and **npm** installed on your system.

### 2. Installation

Clone the repository and install the project dependencies:

```bash
# Install dependencies
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory (or update the existing one) and add your Gemini API Key:

```env
VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
```

> [!TIP]
> You can obtain a free or pay-as-you-go Gemini API Key from the [Google AI Studio](https://aistudio.google.com/).

### 4. Running the Development Server

Start the Vite development server:

```bash
npm run dev
```

The application will be running locally. Open your browser and navigate to the address shown in your terminal (typically `http://localhost:5173`).

---

## 📂 Project Structure

```text
chef_Gemini/
├── .env                  # Environment variables (contains VITE_GEMINI_API_KEY)
├── index.html            # Entry HTML file
├── package.json          # Dependency and script manager
├── vite.config.js        # Vite configurations
└── src/
    ├── App.jsx           # Main React App layout component
    ├── index.jsx         # App mounting entry point
    └── components/
        ├── api.js            # API calling logic, failovers, and fallback recipes
        ├── ClaudeRecipe.jsx  # Suggested recipe display container
        ├── Header.jsx        # App header component
        ├── IngredientsList.jsx # Ingredients checklist and action trigger
        ├── Main.jsx          # Primary state holder and container logic
        └── index.css         # Application stylesheet
```

---

## 🔄 AI Generation & Resiliency Logic

The recipe generation module (`src/components/api.js`) is designed for maximum reliability:

1. **API Key Check**: If `VITE_GEMINI_API_KEY` is missing or set to default, the app automatically generates a mock recipe in Markdown using your exact ingredients.
2. **Multi-Model Sequential Failover**:
   ```mermaid
   graph TD
       A[Start Recipe Fetch] --> B[Try gemini-2.5-flash]
       B -- Success --> C[Return Recipe]
       B -- Rate Limit / 429 / 503 / Quota --> D[Try gemini-1.5-flash]
       D -- Success --> C
       D -- Rate Limit / 429 / 503 / Quota --> E[Try gemini-1.5-pro]
       E -- Success --> C
       E -- Fail / Error --> F[Return Error Message / Fallback]
   ```
3. **Transient Error Resilience**: Detects rate limits (429), overloaded/high demand errors (503), or quota exhaustion, automatically moving to the next model in line to keep the app responsive.

---

## ⚙️ Available Scripts

In the project directory, you can run:
---
MIT license

- `npm run dev`: Runs the app in development mode.
- `npm run build`: Builds the production-ready application inside the `dist` folder.
- `npm run lint`: Runs ESLint to check for code quality and syntax issues.
- `npm run preview`: Previews the locally built production app.
