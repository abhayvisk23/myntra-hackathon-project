'use strict';

// Smart Size & Fit Confidence Advisor
// Computes an anthropometric size index from height (cm), weight (kg),
// preferred fit (Slim / Regular / Relaxed), and optional product-specific brand sizing bias.

const SIZE_BANDS = [
  { size: 'S', min: 0, center: 15, max: 32 },
  { size: 'M', min: 32, center: 48, max: 62 },
  { size: 'L', min: 62, center: 76, max: 88 },
  { size: 'XL', min: 88, center: 102, max: 140 }
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function calculateSizeRecommendation({ heightCm, weightKg, preferredFit = 'Regular', product = null }) {
  const h = Number(heightCm);
  const w = Number(weightKg);

  if (!Number.isFinite(h) || h < 135 || h > 215) {
    return { error: 'Please enter a valid height between 135 cm and 215 cm.' };
  }
  if (!Number.isFinite(w) || w < 38 || w > 145) {
    return { error: 'Please enter a valid weight between 38 kg and 145 kg.' };
  }

  const normalizedFit = ['Slim', 'Regular', 'Relaxed'].includes(preferredFit)
    ? preferredFit
    : 'Regular';

  // Height & weight contribute to a continuous body-frame score (0 - 115 scale)
  const heightMeters = h / 100;
  const bmi = w / (heightMeters * heightMeters);

  // Calibrated for standard Indian apparel sizing charts (S: 36-38, M: 38-40, L: 40-42, XL: 42-44)
  let frameScore = (w - 48) * 1.45 + (h - 160) * 0.65;

  // Preferred fit ease adjustment
  let fitAdjustment = 0;
  if (normalizedFit === 'Slim') fitAdjustment = -4.5;
  if (normalizedFit === 'Relaxed') fitAdjustment = +6.5;

  // Product-specific brand bias & stretch calibration
  let brandAdjustment = 0;
  let brandBiasNote = 'Calibrated to standard Indian retail sizing.';
  if (product) {
    if (product.brandBias === 'runs_small') {
      brandAdjustment += 6.0;
      brandBiasNote = `${product.brand} runs slightly snug in this cut — added +1 ease buffer.`;
    } else if (product.brandBias === 'runs_large') {
      brandAdjustment -= 5.0;
      brandBiasNote = `${product.brand} runs generous in this silhouette — trimmed ease buffer.`;
    } else {
      brandBiasNote = `${product.brand} follows true-to-size Indian chest & waist grading.`;
    }

    if (product.stretch === 'high' && normalizedFit === 'Slim') {
      brandAdjustment -= 2.0;
    }
  }

  const finalScore = frameScore + fitAdjustment + brandAdjustment;

  // Determine primary size band
  let matchedBand = SIZE_BANDS[SIZE_BANDS.length - 1];
  for (const band of SIZE_BANDS) {
    if (finalScore < band.max) {
      matchedBand = band;
      break;
    }
  }

  // Distance to nearest boundary drives Fit Confidence %
  const distToLower = matchedBand.size === 'S' ? 20 : Math.abs(finalScore - matchedBand.min);
  const distToUpper = matchedBand.size === 'XL' ? 20 : Math.abs(matchedBand.max - finalScore);
  const minEdgeDist = Math.min(distToLower, distToUpper);

  // Confidence ranges realistically from 74% (borderline) to 96% (dead center of band)
  let confidence = Math.round(clamp(74 + minEdgeDist * 1.65, 74, 96));

  // If product doesn't stock the ideal size, note availability cleanly
  let stockWarning = null;
  if (product && Array.isArray(product.sizes) && !product.sizes.includes(matchedBand.size)) {
    stockWarning = `Recommended size ${matchedBand.size} is currently out of stock for this item.`;
    confidence = Math.max(70, confidence - 8);
  }

  // Borderline alternative tip
  let alternativeTip = 'You sit comfortably inside this size band.';
  const bandIndex = SIZE_BANDS.findIndex((b) => b.size === matchedBand.size);
  if (minEdgeDist < 5.5) {
    if (distToUpper < distToLower && bandIndex < SIZE_BANDS.length - 1) {
      const nextSize = SIZE_BANDS[bandIndex + 1].size;
      alternativeTip = `Close to the ${matchedBand.size}/${nextSize} boundary — pick ${nextSize} if you prefer extra layering room.`;
    } else if (distToLower <= distToUpper && bandIndex > 0) {
      const prevSize = SIZE_BANDS[bandIndex - 1].size;
      alternativeTip = `Close to the ${prevSize}/${matchedBand.size} boundary — pick ${prevSize} for a sharper tailored drape.`;
    }
  }

  const confidenceTier =
    confidence >= 90 ? 'High Confidence' : confidence >= 82 ? 'Good Fit Match' : 'Borderline Fit';

  return {
    recommendedSize: matchedBand.size,
    confidence,
    confidenceTier,
    inputs: {
      heightCm: h,
      weightKg: w,
      preferredFit: normalizedFit,
      bmi: Number(bmi.toFixed(1))
    },
    brandBiasNote,
    alternativeTip,
    stockWarning,
    productFitNote: product ? product.fitNote : null
  };
}

module.exports = { calculateSizeRecommendation };
