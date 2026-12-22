

# 🛍️ Myntra Smart Outfit Builder & Size-Confidence Storefront

> *Style complete outfits. Know your exact fit before you buy.*  
> **Heisenbug Hunters (Team 5)** · **Veer Bahadur Singh Purvanchal University**

[Live Demo](https://www.google.com/search?q=https%3A%2F%2Fvisk23.netlify.app)







## 🎯 Problem Statement

Online fashion shoppers frequently hesitate at checkout—or return orders—because they are unsure **what pairs well together** or **which size will actually fit comfortably** across different brands.

**Myntra Outfit Studio** solves both problems in one connected full-stack storefront:
- **Zero Styling Guesswork:** Build, score, save, and share 3-piece outfits (`Top + Bottom + Footwear/Accessory`) in one lookbook canvas.
- **Zero Sizing Blindness:** Get a brand-calibrated **Recommended Size (`S / M / L / XL`)** and **Fit Confidence %** before adding to bag.
- **Closed-Loop Return Intelligence:** Every post-order fit review or return reason immediately updates the **Store Insights Dashboard** with SKU-level sizing alerts.

## ✨ Live Features

| Module | What It Delivers | Highlight |
| :--- | :--- | :--- |
| 🔎 **Interactive Fashion Catalog** | 18 curated Indian & global SKUs with real studio product photography, INR pricing, discounts, and ratings | Filter by **Category**, **Occasion** (`Casual / Ethnic / Party / Office`), **Max Budget**, **Size**, **Sort**, and live **Search** |
| 👗 **Mix-and-Match Outfit Builder** | Combine `Top + Bottom + Footwear/Accessory` with real-time combined price & **8% 3-piece bundle savings** | **0–100 Stylist Harmony Score**, 1-click **Auto-Style Look**, and shareable `/?outfit=OUTFIT-XXXX` URLs |
| 📏 **Smart Size & Fit Advisor** | Collects Height (`cm` + live `ft/in`), Weight (`kg`), and Preferred Fit (`Slim / Regular / Relaxed`) | Calibrates per-SKU **brand sizing bias** (`runs_small`, `true_to_size`, `runs_large`) + fabric stretch → **74%–96% Fit Confidence** |
| 🛒 **Bag, Checkout & Fit Loop** | Slide-over shopping bag, quantity controls, mock checkout (`UPI / Card / COD`), and order history | Quick post-order **Fit Feedback / Return Reason** form feeds directly into merchant analytics |
| 📊 **Store Insights Dashboard** | Live KPIs (Orders, Saved Lookbooks, First-Try Fit Match %, Return Flag Rate) | **Most-Saved Outfits Leaderboard**, **Top Sizing Issues** chart, and automated **SKU Calibration Alerts** |

## 👕 Product Studio Preview

| Roadster | Anouk | Libas | Clarks |
| :---: | :---: | :---: | :---: |
|  |  |  |  |
| **Pure Linen Resort Shirt** · ₹1,299 | **Chikankari Straight Kurta** · ₹1,699 | **Festive Silk-Blend Tunic** · ₹1,899 | **Leather Penny Loafers** · ₹3,499 |

## 🏗️ System Architecture

```mermaid
flowchart LR
    A["Storefront UI (HTML5 / CSS3 / ES6 JS)"] -->|"REST JSON / Auto-Fallback"| B["Node.js API Server (backend/server.js)"]
    B --> C["Fit Confidence Engine (fitAdvisor.js)"]
    B --> D["Smart Stylist Engine (stylistEngine.js)"]
    B --> E["Persistent Store (backend/data/store.json)"]
    E -->|"Live Aggregation"| F["Store Insights Dashboard"]
```

### Tech Stack








- **Dual-Mode Architecture:** Runs with the full **Node.js REST API** (`npm start` locally or on Render) and includes an automatic static-host fallback (`frontend/src/js/fallbackApi.js` + `netlify.toml`) so `visk23.netlify.app` runs error-free out of the box.

## 🔌 REST API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
|  | `/api/products` | Filter & sort 18 SKUs (`category`, `occasion`, `maxPrice`, `size`, `q`, `sort`) |
|  | `/api/size-advisor` | Calculate recommended size (`S–XL`), Fit Confidence %, and brand bias note |
|  | `/api/stylist/suggest` | Auto-build a coordinated 3-piece outfit by occasion & budget |
|  | `/api/stylist/evaluate` | Score outfit harmony (`0–100`) and return styling tips |
|  | `/api/outfits` | List saved lookbooks or save a new outfit with a unique `shareCode` |
|  | `/api/outfits/:shareCode` | Reload a shared outfit from `/?outfit=OUTFIT-XXXX` |
|  | `/api/cart` | Add, update quantity, remove items, and apply 8% bundle savings |
|  | `/api/orders` | Place mock checkout orders and list order history |
|  | `/api/feedback` | Submit post-order fit outcome / return reason |
|  | `/api/insights` | Live KPIs, most-saved outfits leaderboard, top sizing issues & SKU alerts |

## 🚀 Quick Start

```bash
git clone https://github.com/abhayvisk23/myntra-hackathon-project.git
cd myntra-hackathon-project

# Start full-stack server (Frontend + Backend API)
npm start
# Open http://localhost:3000

# Run automated 7-test API integration suite
npm test
```

> **Windows 1-Click:** Double-click `START_APP.bat` to launch the server and open the storefront automatically.

## 🏆 Hackathon Judging Criteria Alignment (100 pts)

| Criterion | Weight | How Team 5 Delivers |
| :--- | :---: | :--- |
| **Working Full-Stack Functionality** | **35 pts** | 12 live REST endpoints, persistent storage, shareable outfit links, and **7/7 passing API tests** |
| **UI/UX & Responsiveness** | **25 pts** | Authentic Myntra-inspired design system, 18 real product photos, slide-over bag drawer, mobile-ready grid |
| **Code Quality & GitHub Commits** | **20 pts** | Modular backend/frontend architecture, zero dependency bloat, clean incremental commits on `main` |
| **Innovation & Myntra Relevance** | **20 pts** | Per-SKU brand sizing bias calibration, Stylist Harmony Scorer, and closed-loop SKU Calibration Alerts |

## 👥 Heisenbug Hunters (Team 5)

**Veer Bahadur Singh Purvanchal University** · *Find · Debug · Fix*

| Member | Role |
| :--- | :--- |
| **Isha Shukla** | Team Admin |
| **Abhay Kumar Vishwakarma** | Full-Stack & GitHub (`@abhayvisk23`) |
| **Ananya Tripathi** | Team Member |
| **Ankit Maurya** | Team Member |
| **Avesh Kumar** | Team Member |

Built by **Heisenbug Hunters (Team 5)** for the Myntra Hackathon · [Live Demo](https://www.google.com/search?q=https%3A%2F%2Fvisk23.netlify.app) · [GitHub Repo](https://github.com/abhayvisk23/myntra-hackathon-project)