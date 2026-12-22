&lt;div align=&quot;center&quot;&gt;

&lt;img src=&quot;frontend/public/images/heisenbug-hunters-logo.png&quot; alt=&quot;Heisenbug Hunters Logo&quot; width=&quot;150&quot; /&gt;

# 🛍️ Myntra Smart Outfit Builder & Size-Confidence Storefront

### *Style complete outfits. Know your exact fit before you buy.*

**Heisenbug Hunters (Team 5)** · **Veer Bahadur Singh Purvanchal University**

&lt;p&gt;
  &lt;a href=&quot;https://visk23.netlify.app&quot;&gt;
    &lt;img src=&quot;https://img.shields.io/badge/Live%20Demo-visk23.netlify.app-FF3F6C?style=for-the-badge&amp;logo=netlify&amp;logoColor=white&quot; alt=&quot;Live Demo&quot; /&gt;
  &lt;/a&gt;
  &lt;img src=&quot;https://img.shields.io/badge/Team-Heisenbug%20Hunters%20(Team%205)-282C3F?style=for-the-badge&quot; alt=&quot;Team 5&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/Node.js-18%2B-03A685?style=for-the-badge&amp;logo=node.js&amp;logoColor=white&quot; alt=&quot;Node.js 18+&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/API%20Tests-7%2F7%20Passing-10B981?style=for-the-badge&amp;logo=checkmarx&amp;logoColor=white&quot; alt=&quot;Tests Passing&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/Deploy-Render%20%7C%20Netlify-F59E0B?style=for-the-badge&quot; alt=&quot;Deploy Ready&quot; /&gt;
&lt;/p&gt;

&lt;p&gt;
  &lt;a href=&quot;#-live-features&quot;&gt;✨ Features&lt;/a&gt; •
  &lt;a href=&quot;#-product-studio-preview&quot;&gt;👕 Catalog Preview&lt;/a&gt; •
  &lt;a href=&quot;#-system-architecture&quot;&gt;🏗️ Architecture&lt;/a&gt; •
  &lt;a href=&quot;#-rest-api-endpoints&quot;&gt;🔌 API Docs&lt;/a&gt; •
  &lt;a href=&quot;#-quick-start&quot;&gt;🚀 Quick Start&lt;/a&gt; •
  &lt;a href=&quot;#-heisenbug-hunters-team-5&quot;&gt;👥 Team 5&lt;/a&gt;
&lt;/p&gt;

&lt;img src=&quot;frontend/public/images/hero-studio.png&quot; alt=&quot;Myntra Smart Outfit Studio Banner&quot; width=&quot;820&quot; /&gt;

&lt;/div&gt;

---

## 🎯 Problem Statement

Online fashion shoppers frequently hesitate at checkout—or return orders—because they are unsure **what pairs well together** or **which size will actually fit comfortably** across different brands.

**Myntra Outfit Studio** solves both problems in one connected full-stack storefront:
- **Zero Styling Guesswork:** Build, score, save, and share 3-piece outfits (`Top + Bottom + Footwear/Accessory`) in one lookbook canvas.
- **Zero Sizing Blindness:** Get a brand-calibrated **Recommended Size (`S / M / L / XL`)** and **Fit Confidence %** before adding to bag.
- **Closed-Loop Return Intelligence:** Every post-order fit review or return reason immediately updates the **Store Insights Dashboard** with SKU-level sizing alerts.

---

## ✨ Live Features

| Module | What It Delivers | Highlight |
| :--- | :--- | :--- |
| 🔎 **Interactive Fashion Catalog** | 18 curated Indian & global SKUs with real studio product photography, INR pricing, discounts, and ratings | Filter by **Category**, **Occasion** (`Casual / Ethnic / Party / Office`), **Max Budget**, **Size**, **Sort**, and live **Search** |
| 👗 **Mix-and-Match Outfit Builder** | Combine `Top + Bottom + Footwear/Accessory` with real-time combined price & **8% 3-piece bundle savings** | **0–100 Stylist Harmony Score**, 1-click **Auto-Style Look**, and shareable `/?outfit=OUTFIT-XXXX` URLs |
| 📏 **Smart Size & Fit Advisor** | Collects Height (`cm` + live `ft/in`), Weight (`kg`), and Preferred Fit (`Slim / Regular / Relaxed`) | Calibrates per-SKU **brand sizing bias** (`runs_small`, `true_to_size`, `runs_large`) + fabric stretch → **74%–96% Fit Confidence** |
| 🛒 **Bag, Checkout & Fit Loop** | Slide-over shopping bag, quantity controls, mock checkout (`UPI / Card / COD`), and order history | Quick post-order **Fit Feedback / Return Reason** form feeds directly into merchant analytics |
| 📊 **Store Insights Dashboard** | Live KPIs (Orders, Saved Lookbooks, First-Try Fit Match %, Return Flag Rate) | **Most-Saved Outfits Leaderboard**, **Top Sizing Issues** chart, and automated **SKU Calibration Alerts** |

---

## 👕 Product Studio Preview

&lt;div align=&quot;center&quot;&gt;
&lt;table&gt;
  &lt;tr&gt;
    &lt;td align=&quot;center&quot; width=&quot;25%&quot;&gt;
      &lt;img src=&quot;frontend/public/images/products/top-roadster-linen-sage.jpg&quot; width=&quot;180&quot; alt=&quot;Roadster Linen Shirt&quot; /&gt;&lt;br/&gt;
      &lt;b&gt;Roadster&lt;/b&gt;&lt;br/&gt;
      &lt;sub&gt;Pure Linen Resort Shirt · ₹1,299&lt;/sub&gt;
    &lt;/td&gt;
    &lt;td align=&quot;center&quot; width=&quot;25%&quot;&gt;
      &lt;img src=&quot;frontend/public/images/products/top-anouk-kurta-ivory.jpg&quot; width=&quot;180&quot; alt=&quot;Anouk Chikankari Kurta&quot; /&gt;&lt;br/&gt;
      &lt;b&gt;Anouk&lt;/b&gt;&lt;br/&gt;
      &lt;sub&gt;Chikankari Straight Kurta · ₹1,699&lt;/sub&gt;
    &lt;/td&gt;
    &lt;td align=&quot;center&quot; width=&quot;25%&quot;&gt;
      &lt;img src=&quot;frontend/public/images/products/top-libas-festive-wine.jpg&quot; width=&quot;180&quot; alt=&quot;Libas Festive Tunic&quot; /&gt;&lt;br/&gt;
      &lt;b&gt;Libas&lt;/b&gt;&lt;br/&gt;
      &lt;sub&gt;Festive Silk-Blend Tunic · ₹1,899&lt;/sub&gt;
    &lt;/td&gt;
    &lt;td align=&quot;center&quot; width=&quot;25%&quot;&gt;
      &lt;img src=&quot;frontend/public/images/products/acc-clarks-loafer-tan.jpg&quot; width=&quot;180&quot; alt=&quot;Clarks Leather Loafers&quot; /&gt;&lt;br/&gt;
      &lt;b&gt;Clarks&lt;/b&gt;&lt;br/&gt;
      &lt;sub&gt;Leather Penny Loafers · ₹3,499&lt;/sub&gt;
    &lt;/td&gt;
  &lt;/tr&gt;
&lt;/table&gt;
&lt;/div&gt;

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    A["🛍️ Storefront UI<br/>(HTML5 · CSS3 · ES6 JS)"] -->|"REST JSON / Auto-Fallback"| B["⚙️ Node.js API Server<br/>(backend/server.js)"]
    B --> C["📏 Fit Confidence Engine<br/>(fitAdvisor.js)"]
    B --> D["✨ Smart Stylist Engine<br/>(stylistEngine.js)"]
    B --> E["💾 Persistent Store<br/>(backend/data/store.json)"]
    E -->|"Live Aggregation"| F["📊 Store Insights Dashboard<br/>(Top Outfits & SKU Alerts)"]
```

### Tech Stack
&lt;p&gt;
  &lt;img src=&quot;https://img.shields.io/badge/HTML5-E34F26?style=flat-square&amp;logo=html5&amp;logoColor=white&quot; alt=&quot;HTML5&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/CSS3-1572B6?style=flat-square&amp;logo=css3&amp;logoColor=white&quot; alt=&quot;CSS3&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/JavaScript%20ES6-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black&quot; alt=&quot;JavaScript&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/Node.js-339933?style=flat-square&amp;logo=node.js&amp;logoColor=white&quot; alt=&quot;Node.js&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/REST%20API-FF3F6C?style=flat-square&quot; alt=&quot;REST API&quot; /&gt;
  &lt;img src=&quot;https://img.shields.io/badge/Netlify%20Ready-00C7B7?style=flat-square&amp;logo=netlify&amp;logoColor=white&quot; alt=&quot;Netlify&quot; /&gt;
&lt;/p&gt;

- **Dual-Mode Architecture:** Runs with the full **Node.js REST API** (`npm start` locally or on Render) and includes an automatic static-host fallback (`frontend/src/js/fallbackApi.js` + `netlify.toml`) so `visk23.netlify.app` runs error-free out of the box.

---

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

---

## 🚀 Quick Start

### Option 1: Run Locally (Zero `npm install` Needed)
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

---

## 🏆 Hackathon Judging Criteria Alignment (100 pts)

| Criterion | Weight | How Team 5 Delivers |
| :--- | :---: | :--- |
| **Working Full-Stack Functionality** | **35 pts** | 12 live REST endpoints, persistent storage, shareable outfit links, and **7/7 passing API tests** |
| **UI/UX & Responsiveness** | **25 pts** | Authentic Myntra-inspired design system, 18 real product photos, slide-over bag drawer, mobile-ready grid |
| **Code Quality & GitHub Commits** | **20 pts** | Modular backend/frontend architecture, zero dependency bloat, clean incremental commits on `main` |
| **Innovation & Myntra Relevance** | **20 pts** | Per-SKU brand sizing bias calibration, Stylist Harmony Scorer, and closed-loop SKU Calibration Alerts |

---

## 👥 Heisenbug Hunters (Team 5)

**Veer Bahadur Singh Purvanchal University** · *Find · Debug · Fix*

| Member | Role |
| :--- | :--- |
| **Isha Shukla** | Team Admin |
| **Abhay Kumar Vishwakarma** | Full-Stack & GitHub (`@abhayvisk23`) |
| **Ananya Tripathi** | Team Member |
| **Ankit Maurya** | Team Member |
| **Avesh Kumar** | Team Member |

---

&lt;div align=&quot;center&quot;&gt;
  &lt;sub&gt;Built with focus by &lt;b&gt;Heisenbug Hunters (Team 5)&lt;/b&gt; for the Myntra Hackathon · &lt;a href=&quot;https://visk23.netlify.app&quot;&gt;Live Demo&lt;/a&gt; · &lt;a href=&quot;https://github.com/abhayvisk23/myntra-hackathon-project&quot;&gt;GitHub Repo&lt;/a&gt;&lt;/sub&gt;
&lt;/div&gt;
