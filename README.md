# ⚡ KAIROS — Community Edition AI Creative Operating System

[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Release](https://img.shields.io/badge/Release-Community_Edition_5.0-indigo.svg)](https://github.com/Mr-ABX/KAIROS---The-AI-Cockpit-Beta-4.O-_-z2.0-BYOK-SaaS-)
[![Engine](https://img.shields.io/badge/Dual_BYOK-Google_Gemini_%2B_OpenRouter-amber.svg)](#-dual-byok-neural-routing)
[![Privacy](https://img.shields.io/badge/Architecture-100%25_Local--First-emerald.svg)](#-local-first--zero-server-privacy)
[![PWA](https://img.shields.io/badge/Platform-Web_%2F_Desktop_PWA-blue.svg)](#-pwa-desktop-app)

> **"From Creative Chaos to Brand Consistency."**  
> KAIROS Community Edition is a 100% free, local-first AI Creative Operating System designed for digital artists, brands, and agencies. Relight products, synthesize multi-angle photography, compose marketing campaigns, and orchestrate frontier models—with **zero subscription fees** and **zero server telemetry**.

---

## 🌟 Highlights

- **100% Free Community Edition**: No paywalls, no subscriptions, no forced licensing. MIT Licensed for community exploration and commercial use.
- **Dual BYOK Neural Routing**: Connect your own **Google AI Studio** key (`AIza...`) and **OpenRouter** key (`sk-or-v1-...`) directly. Pay wholesale provider prices with 0% markup.
- **Universal Model Passthrough**: Plug and play **any custom model ID** (`nanobana-2.1`, `image-2.5-chiq`, `black-forest-labs/flux-2`, `recraft/recraft-v4`, etc.) with instant auto-routing.
- **Local-First Privacy**: All Brand DNA, reference photography, rosters, and generated assets remain encrypted inside your browser's local **IndexedDB**. Zero data is transmitted to external servers.
- **PWA Desktop Installation**: Install and run KAIROS as a standalone native desktop app on macOS, Windows, and Linux.

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/Mr-ABX/KAIROS---The-AI-Cockpit-Beta-4.O-_-z2.0-BYOK-SaaS-.git
cd KAIROS---The-AI-Cockpit-Beta-4.O-_-z2.0-BYOK-SaaS-
npm install
```

### 2. Run Locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Connect Your Keys (Inside the App)
Open the **Control Center** (gear icon in the top right) or connect directly from the Launchpad:
- **Google AI Studio**: Paste your Gemini API key from [aistudio.google.com](https://aistudio.google.com/app/apikey).
- **OpenRouter**: Paste your OpenRouter API key from [openrouter.ai](https://openrouter.ai/keys).

---

## 🌐 Live Deployments

- **Creative Cockpit App**: [https://app-kairos.xbuilds.online](https://app-kairos.xbuilds.online)
- **Community Landing Page**: [https://trykairos.xbuilds.online](https://trykairos.xbuilds.online)

---

## 🧠 Dual BYOK Neural Routing

KAIROS decouples logic and visual synthesis across independent engines:

```mermaid
graph TD
    User["Creator / Studio"] --> Cockpit["KAIROS Cockpit"]
    Cockpit --> Router{"Dual BYOK Engine"}
    
    Router -->|Google AI Studio| Google["Google GenAI API"]
    Google --> G1["Gemini 3.1 Flash Image (NB 2)"]
    Google --> G2["Gemini 3 Pro Image (NB Pro 2K/4K)"]
    Google --> G3["Gemini 2.5 Flash / Pro"]
    Google --> G4["Custom Google Slug (nanobana-2.1)"]
    
    Router -->|OpenRouter Unified| OR["OpenRouter API"]
    OR --> O1["FLUX 1.1 Pro / FLUX 2"]
    OR --> O2["Recraft V3 / V4 Styles Pro"]
    OR --> O3["Claude 3.7 Sonnet / DeepSeek R1"]
    OR --> O4["Custom Model Passthrough (image-2.5-chiq)"]
```

### Model Capabilities Supported Out-of-the-Box:
| Family | Engine | Typical Use Case |
|---|---|---|
| **Nano Banana 2** (`gemini-3.1-flash-image`) | Google | Sub-second commercial product synthesis |
| **Nano Banana Pro** (`gemini-3-pro-image-preview`) | Google | Studio photography in 2K and 4K |
| **FLUX.1 Pro / FLUX 2** | OpenRouter | Hyper-realistic textures and complex lighting |
| **Recraft V3 & V4** | OpenRouter | Vector graphic designs, typography, and branded styles |
| **Claude 3.7 & DeepSeek R1** | OpenRouter | Advanced creative director briefs & campaign strategy |
| **Universal Passthrough** | Any | Type any valid model slug in the Studio Engine selector |

---

## 🛠️ The 12 Studio Modules

1. **🎨 The Studio**: 3D geometric camera re-angling, interactive relighting, material transmutation, and inpainting.
2. **✨ Onyx AI Prompt Enhancer**: 1-click photorealistic lens, aperture, and lighting compiler.
3. **🧬 The DNA Vault**: Persistent brand memory layer (Logos, HEX palettes, Typography, Brand Avoidances).
4. **🧠 Strategy Hub & KAI**: Co-pilot AI director providing high-level marketing briefs and campaign architecture.
5. **📝 Copy Forge**: Marketing copy variations, hooks, ad descriptions, and taglines.
6. **👥 Casting Agency**: Virtual model roster management with facial identity preservation.
7. **🎥 Motion Lab**: Frame sequencer and video prompting.
8. **📦 Media Vault**: Full asset history with high-resolution export, batch tags, and metadata filtering.
9. **🖌️ Canvas Editor**: In-browser design workstation for overlays, typography, and cropping.
10. **📐 Whiteboard**: Freeform node-based ideation and campaign mapping.
11. **🧪 Logo Sandbox**: Vector identity and mark testing ground.
12. **📦 Workspace Exporter**: Encrypted single-click `.cockpit` / `.zip` migration between devices.

---

## 🔒 100% Local-First & Zero Server Privacy

- **No Remote Databases**: Your Brand DNA, images, keys, and projects never touch our servers.
- **Client-Side Persistence**: Data is written directly to the browser's `IndexedDB` and `localStorage`.
- **Zero Telemetry**: No user analytics, no session replays, and no third-party trackers.

---

## 🌐 1-Click Deployment (Vercel)

Deploy your own live instance of KAIROS in seconds:

1. Fork this repository.
2. Import the repo into [Vercel](https://vercel.com/new).
3. Set **Framework Preset** to `Vite`.
4. Click **Deploy**!
5. (Optional) Point your custom domain or subdomain (e.g. `kairos.yourdomain.com`).

---

## 🤝 Contributing

Contributions from the open-source community are warmly welcomed!
1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/NewSuperpower`).
3. Commit your Changes (`git commit -m 'feat: add superpower'`).
4. Push to the Branch (`git push origin feature/NewSuperpower`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for more information.

---

<p align="center">
  <b>Built with ❤️ by INFNI-T' Enterprises and the AI Community.</b>
</p>