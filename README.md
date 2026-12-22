# FITVERSE — Your Style. Your Perfect Fit.

An independent hackathon prototype for a smarter fashion-shopping journey: discover products, build looks, get transparent size guidance, place demo orders, and learn from fit feedback.

> This is an independent student prototype. It is not affiliated with, endorsed by, or connected to Myntra. Product names and brands are sample catalogue data.

## Why FITVERSE

Online shoppers often struggle with two decisions: *Does this outfit work together?* and *Which size should I start with?* FITVERSE brings outfit composition and size guidance into one shopping flow.

## Features

- **Discover:** Search and filter a seeded catalogue by category, occasion, available size, and budget.
- **Outfit Studio:** Combine a top, bottom, and footwear/accessory; see the total price; save, reload, share, or add the complete look to the cart.
- **Fit Advisor:** Enter height, weight, and preferred fit to receive an estimated starting size and an illustrative confidence score.
- **Cart & demo checkout:** Change quantities, remove items, and place a mock order. No payment or shipment is processed.
- **Fit feedback:** Submit a post-order fit/return reason.
- **Store Insights:** Review saved-look combinations, demo order counts, and fit-feedback patterns.

## Stack

- Frontend: semantic HTML, CSS, vanilla JavaScript
- Backend: Node.js built-in HTTP server and REST endpoints
- Persistence: JSON file (`data/store.json`)
- No third-party npm dependencies or API keys required

## Run locally

Requirements: Node.js 18 or later.

```bash
npm start
```

Open http://localhost:3000.

For development with automatic server restart:

```bash
npm run dev
```

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Deployment health check |
| GET | `/api/products` | Product catalogue and filters |
| POST | `/api/fit` | Size guidance estimate |
| GET / POST | `/api/outfits` | List and save user looks |
| DELETE | `/api/outfits/:id` | Delete a saved look |
| GET / POST | `/api/orders` | List and place demo orders |
| POST | `/api/feedback` | Submit order fit feedback |
| GET | `/api/insights` | Aggregate store insights |

Profile-scoped endpoints use the `X-User-Id` request header. The browser creates a local anonymous demo identifier. This is not production authentication.

## Deploy from GitHub

### Recommended: Render (frontend + Node backend together)

1. Create a GitHub repository named `fitverse-hackathon`.
2. Upload/push the contents of this project to the repository root (so `server.js`, `package.json`, and `public/` are at the root).
3. In Render, choose **New → Blueprint** and connect the GitHub repository.
4. Render reads `render.yaml`. Review the service and persistent disk plan, then deploy.
5. Open the generated `onrender.com` URL and test `/api/health`.

The included Render Blueprint uses a persistent disk for `data/store.json`. Persistent disks may require a paid Render plan. If you choose a free ephemeral service instead, saved outfits/orders/feedback can reset when the service restarts or redeploys.

### Git commands

Run these from the extracted project folder:

```bash
git init
git add .
git commit -m "chore: initialize FitVerse hackathon project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/fitverse-hackathon.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username. Do not commit private credentials or real customer data.

## Two-minute judge walkthrough

1. Search for a kurta and filter the catalogue to Ethnic.
2. Open Outfit Studio and select a top, bottom, and finishing touch. Explain the live total.
3. Save the look and copy its share link. Open the link in another tab to demonstrate restoration.
4. Use Find my size. Explain that the output is a prototype estimate, not a guaranteed fit.
5. Add an item to the bag and place a demo order.
6. Submit a fit reason such as Too small, then open Store Insights to show the feedback loop.

## Fit model: be transparent

The current size advisor is a simple BMI/height/preferred-fit heuristic used to demonstrate the user flow. Its percentage is an illustrative UI score, **not a statistically calibrated probability**. Height and weight alone cannot reliably determine garment fit. A real product would need brand-specific garment measurements, chest/waist/hip measurements, footwear size charts, consented fit outcomes, and model validation.

## Scope and production limitations

- Demo checkout does not charge money or create shipments.
- Anonymous browser IDs are a prototype profile mechanism, not secure identity.
- JSON-file storage is suitable for a small demo, not concurrent production traffic.
- A production launch needs authentication, a database, transactional writes, rate limiting, privacy controls, inventory integration, and validated size charts.
- Use licensed product photography and verify all product/brand references before public commercial use.

## Team contribution and Git history

Use real commits as the team builds and tests features. The GitHub Actions workflow checks JavaScript syntax on pushes and pull requests. Do not backdate or fabricate commits; judges may ask you to explain the implementation.
