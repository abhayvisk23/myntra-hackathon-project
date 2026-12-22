'use strict';

// Smart Stylist Engine (Bonus innovation feature)
// Evaluates Top + Bottom + Footwear/Accessory harmony and suggests missing pieces.

const COMPATIBLE_TONES = {
  earth: ['dark', 'neutral', 'earth', 'warm'],
  neutral: ['earth', 'dark', 'cool', 'warm', 'neutral'],
  dark: ['neutral', 'cool', 'earth', 'dark', 'warm'],
  cool: ['neutral', 'dark', 'cool', 'earth'],
  warm: ['neutral', 'dark', 'warm', 'earth']
};

function evaluateOutfitHarmony(top, bottom, accessory) {
  const pieces = [top, bottom, accessory].filter(Boolean);
  if (pieces.length === 0) {
    return { score: 0, label: 'Start Styling', tips: ['Pick a Top, Bottom, and Footwear/Accessory to score your look.'] };
  }

  let score = 62;
  const tips = [];

  // 1. Completeness bonus
  if (pieces.length === 3) {
    score += 14;
  } else {
    tips.push(`Add ${3 - pieces.length} more piece${3 - pieces.length > 1 ? 's' : ''} to unlock full-outfit synergy.`);
  }

  // 2. Occasion coherence
  const occasions = pieces.map((p) => p.occasion);
  const uniqueOccasions = new Set(occasions);
  if (uniqueOccasions.size === 1 && pieces.length >= 2) {
    score += 14;
    tips.push(`Strong ${occasions[0]} occasion match across selected pieces.`);
  } else if (uniqueOccasions.size === 2 && !uniqueOccasions.has('Ethnic')) {
    score += 7;
    tips.push('Smart-casual crossover pairing — balances relaxed and structured pieces.');
  } else if (uniqueOccasions.has('Ethnic') && uniqueOccasions.size > 1) {
    score -= 4;
    tips.push('Tip: Pairing Ethnic pieces with matching Ethnic or Neutral accessories keeps the silhouette cohesive.');
  }

  // 3. Color tone harmony
  if (top && bottom) {
    const allowed = COMPATIBLE_TONES[top.tone] || ['neutral'];
    if (allowed.includes(bottom.tone)) {
      score += 6;
    }
    if (top.colorHex === bottom.colorHex && top.tone !== 'dark') {
      score -= 3;
    }
  }

  if (accessory && (top || bottom)) {
    const anchor = top || bottom;
    const allowed = COMPATIBLE_TONES[anchor.tone] || ['neutral'];
    if (allowed.includes(accessory.tone)) {
      score += 4;
    }
  }

  const finalScore = Math.max(55, Math.min(98, score));
  const label =
    finalScore >= 90 ? 'Stylist Approved' : finalScore >= 80 ? 'Well Coordinated' : 'Experimental Mix';

  return { score: finalScore, label, tips };
}

function suggestCompleteLook(products, { occasion = null, topId = null, maxBudget = null } = {}) {
  const tops = products.filter((p) => p.category === 'Top');
  const bottoms = products.filter((p) => p.category === 'Bottom');
  const accessories = products.filter((p) => p.category === 'Footwear/Accessory');

  const chosenTop =
    (topId && tops.find((t) => t.id === topId)) ||
    (occasion && tops.find((t) => t.occasion === occasion)) ||
    tops[0];

  const targetOccasion = occasion || chosenTop.occasion;

  const matchingBottoms = bottoms
    .filter((b) => b.occasion === targetOccasion || b.tone === 'neutral' || b.tone === 'dark')
    .sort((a, b) => {
      const aMatch = a.occasion === targetOccasion ? 1 : 0;
      const bMatch = b.occasion === targetOccasion ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return a.price - b.price;
    });

  const matchingAccessories = accessories
    .filter((a) => a.occasion === targetOccasion || a.tone === 'neutral' || a.tone === 'earth')
    .sort((a, b) => {
      const aMatch = a.occasion === targetOccasion ? 1 : 0;
      const bMatch = b.occasion === targetOccasion ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return a.price - b.price;
    });

  let bestBottom = matchingBottoms[0] || bottoms[0];
  let bestAccessory = matchingAccessories[0] || accessories[0];

  if (maxBudget && Number.isFinite(Number(maxBudget))) {
    const cap = Number(maxBudget);
    for (const b of matchingBottoms) {
      for (const a of matchingAccessories) {
        if (chosenTop.price + b.price + a.price <= cap) {
          bestBottom = b;
          bestAccessory = a;
          break;
        }
      }
    }
  }

  const harmony = evaluateOutfitHarmony(chosenTop, bestBottom, bestAccessory);
  return {
    top: chosenTop,
    bottom: bestBottom,
    accessory: bestAccessory,
    totalPrice: chosenTop.price + bestBottom.price + bestAccessory.price,
    occasion: targetOccasion,
    harmony
  };
}

module.exports = { evaluateOutfitHarmony, suggestCompleteLook };
