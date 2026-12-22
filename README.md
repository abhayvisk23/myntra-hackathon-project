<p align="left"><img src="frontend/public/images/heisenbug-hunters-logo.png" alt="Heisenbug Hunters Logo" width="140" /></p>

# Myntra Smart Outfit Builder & Size-Confidence Storefront

**Heisenbug Hunters (Team 5)** · Veer Bahadur Singh Purvanchal University · Full-Stack Hackathon Submission  
GitHub: [`abhayvisk23/myntra-hackathon-project`](https://github.com/abhayvisk23/myntra-hackathon-project)

### Heisenbug Hunters (Team 5) — Find · Debug · Fix
- **Isha Shukla** (Team Admin)
- **Ananya Tripathi**
- **Abhay Kumar Vishwakarma**
- **Ankit Maurya**
- **Avesh Kumar**

## Overview
Online fashion shoppers frequently abandon carts or return orders because they are unsure what pairs well together or which size will fit comfortably across different brands. **Myntra Outfit Studio** combines an interactive fashion storefront, a 3-piece Mix-and-Match Lookbook Builder with shareable links, a brand-calibrated Size & Fit Confidence Advisor, and a closed-loop Post-Order Fit Feedback → Store Insights analytics dashboard.

## Core Features
1. **Interactive Fashion Catalog & Smart Filters**
   - Filter 18 curated Indian & global fashion SKUs by Category (`Top`, `Bottom`, `Footwear/Accessory`), Occasion (`Casual`, `Ethnic`, `Party`, `Office`), Max Budget slider, Size Availability (`S / M / L / XL`), Sort order, and live Search.
2. **Mix-and-Match Outfit Builder (Lookbook)**
   - Combine `Top + Bottom + Footwear/Accessory`, see real-time combined price + 8% 3-piece bundle savings, save looks to your profile, and copy a working shareable URL (`/?outfit=OUTFIT-XXXX`).
   - Includes a **Smart Stylist Engine** that calculates a 0–100 Outfit Harmony Score and offers one-click **Auto-Style Look** per occasion.
3. **Smart Size & Fit Confidence Advisor**
   - Takes Height (cm + live ft/in conversion), Weight (kg), and Preferred Fit (`Slim` / `Regular` / `Relaxed`), plus optional SKU-level brand sizing bias (`runs_small`, `true_to_size`, `runs_large`) and fabric stretch.
   - Outputs Recommended Size (`S / M / L / XL`), Fit Confidence %, borderline between-sizes guidance, and overlays live fit badges across the catalog and product modals.
4. **Cart, Mock Checkout & Fit-Feedback Loop → Store Insights**
   - Full shopping bag drawer with quantity controls, bundle savings, mock checkout (UPI / Card / COD), order history, and a post-order Fit Feedback / Return Reason form.
   - Submissions immediately update the live **Store Insights Dashboard** (Most-Saved Outfits Leaderboard, Top Sizing Issues chart, and SKU Sizing Calibration Alerts).

## Tech Stack
- **Backend:** Node.js (v18+) REST API (`backend/server.js`, modular routes & services, zero external runtime dependencies for instant hackathon setup)
- **Persistence:** Atomic JSON datastore (`backend/data/store.json`) pre-seeded with realistic outfits, orders, and fit logs
- **Frontend:** Responsive HTML5, modern CSS3 design system, modular ES6 JavaScript (`frontend/src/js/`)

## Quick Start (Run Locally in 10 Seconds)
```bash
# 1. Start the full-stack server (Frontend + Backend API)
npm start

# 2. Open in your browser
# http://localhost:3000

# 3. Run automated end-to-end API tests
npm test
```

## Push to GitHub (`abhayvisk23`)
This repository already includes clean incremental Git commits. Create an empty repository named `myntra-hackathon-project` on GitHub under `abhayvisk23`, then run:
```bash
git remote add origin https://github.com/abhayvisk23/myntra-hackathon-project.git
git branch -M main
git push -u origin main
```

## REST API Endpoints
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Filter & sort catalog (`category`, `occasion`, `maxPrice`, `size`, `q`, `sort`) |
| `POST` | `/api/size-advisor` | Calculate recommended size (`S–XL`), Fit Confidence %, and brand bias note |
| `GET` | `/api/stylist/suggest` | Auto-build a coordinated 3-piece outfit by occasion/budget |
| `POST` | `/api/stylist/evaluate` | Score outfit harmony (0–100) and styling tips |
| `GET / POST` | `/api/outfits` | List saved outfits or save a new outfit with a unique `shareCode` |
| `GET` | `/api/outfits/:shareCode` | Load a shared outfit from a link |
| `GET / POST / PATCH / DELETE` | `/api/cart` | Manage shopping bag items and bundle discounts |
| `GET / POST` | `/api/orders` | View order history and place mock checkout orders |
| `POST` | `/api/feedback` | Record post-order fit outcome / return reason |
| `GET` | `/api/insights` | Live KPIs, most-saved outfits, top sizing issues, and SKU calibration alerts |
