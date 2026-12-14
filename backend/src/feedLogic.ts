// backend/src/feedLogic.ts

export const INGREDIENT_DB = {
  "Maize": { cp: 9, maxInclusion: 60 }, 
  "Soya": { cp: 46, maxInclusion: 25 },
  "Pollard": { cp: 16, maxInclusion: 30 },
  "Groundnuts": { cp: 48, maxInclusion: 15 },
  "Fish Meal": { cp: 60, maxInclusion: 10 },
  "Macadamia": { cp: 28, maxInclusion: 10 }
};

export const PIG_REQUIREMENTS = {
  "Starter": { targetCp: 18, minCp: 17 },
  "Grower": { targetCp: 16, minCp: 15 },
  "Finisher": { targetCp: 14, minCp: 13 }
};

// Helper to get stage based on age
const getStageFromAge = (ageInDays: number) => {
  if (ageInDays <= 60) return "Starter";
  if (ageInDays > 60 && ageInDays <= 110) return "Grower";
  return "Finisher";
};

// --- AGENT 1: SYSTEM AGENT (Suggest Formula) ---
export function suggestFormula(stage: string) {
  const target = PIG_REQUIREMENTS[stage as keyof typeof PIG_REQUIREMENTS] || PIG_REQUIREMENTS["Grower"];
  
  let formula: { [key: string]: number } = {};
  let remaining = 100;
  
  // Base logic for suggestion
  if (stage === "Starter") {
    formula["Soya"] = 20; remaining -= 20;
    formula["Fish Meal"] = 5; remaining -= 5;
    formula["Maize"] = 50; remaining -= 50;
    formula["Pollard"] = remaining;
  } else if (stage === "Grower") {
    formula["Soya"] = 18; remaining -= 18;
    formula["Maize"] = 55; remaining -= 55;
    formula["Pollard"] = 20; remaining -= 20;
    formula["Groundnuts"] = remaining;
  } else {
    formula["Soya"] = 12; remaining -= 12;
    formula["Maize"] = 65; remaining -= 65;
    formula["Pollard"] = 23;
  }

  // Calculate CP
  let calculatedCp = 0;
  for (const [ing, parts] of Object.entries(formula)) {
    const cp = INGREDIENT_DB[ing as keyof typeof INGREDIENT_DB].cp;
    calculatedCp += (parts / 100) * cp;
  }

  return {
    stage,
    formula,
    calculatedCp: calculatedCp.toFixed(1),
    targetCp: target.targetCp
  };
}

// --- AGENT 2: SMART AUTOMATED AGENT (Analyze Farmer's Mix) ---
export function analyzeManualMix(
  pigAgeInDays: number, 
  numPigs: number, 
  manualIngredients: { name: string, kg: number }[]
) {
  const stage = getStageFromAge(pigAgeInDays);
  const target = PIG_REQUIREMENTS[stage as keyof typeof PIG_REQUIREMENTS];
  
  let totalCp = 0;
  let totalKg = 0;
  const ingredientBreakdown: any[] = [];

  // 1. Calculate the CP and total weight of the manual mix
  manualIngredients.forEach(ing => {
    const dbKey = Object.keys(INGREDIENT_DB).find(k => k.toLowerCase() === ing.name.toLowerCase());
    const cpValue = dbKey ? INGREDIENT_DB[dbKey as keyof typeof INGREDIENT_DB].cp : 0;
    
    totalCp += (ing.kg * cpValue) / 100;
    totalKg += ing.kg;
    
    ingredientBreakdown.push({
      name: ing.name,
      kg: ing.kg,
      cp: cpValue
    });
  });

  const scaledCp = totalKg > 0 ? (totalCp / totalKg) * 100 : 0;
  
  // 2. Calculate total daily feed needed based on number of pigs
  // Standard daily feed amounts (kg/day per pig) based on the Kenyan guide
  let dailyFeedPerPig = 2.0; 
  if (pigAgeInDays >= 50 && pigAgeInDays <= 60) dailyFeedPerPig = 0.75;
  else if (pigAgeInDays > 60 && pigAgeInDays <= 80) dailyFeedPerPig = 1.2;
  else if (pigAgeInDays > 80 && pigAgeInDays <= 110) dailyFeedPerPig = 1.8;
  else if (pigAgeInDays > 110 && pigAgeInDays <= 140) dailyFeedPerPig = 2.5;
  else if (pigAgeInDays > 140) dailyFeedPerPig = 2.9;

  const totalDailyFeedNeeded = dailyFeedPerPig * numPigs;

  // 3. Generate Smart Advice
  let advice: string[] = [];
  let status = "GOOD";

  // Check Protein Status
  if (scaledCp < target.minCp) {
    status = "BAD";
    advice.push(`Your mix has ${scaledCp.toFixed(1)}% CP, which is too low for a ${stage} pig (Target: ${target.targetCp}%).`);
    
    // Recommend specific ingredient changes
    const currentSoya = ingredientBreakdown.find(i => i.name.toLowerCase() === 'soya')?.kg || 0;
    const currentMaize = ingredientBreakdown.find(i => i.name.toLowerCase() === 'maize')?.kg || 0;
    
    if (currentSoya < 20) {
      advice.push(`👉 ADD more Soya or Fish Meal. Your current Soya is only ${currentSoya}kg. You need at least 20kg to hit the protein target.`);
    }
    if (currentMaize > 55) {
      advice.push(`👉 DEDUCT some Maize. You have ${currentMaize}kg of Maize. Reduce it to around 50kg to make room for more protein.`);
    }
  } else if (scaledCp < target.targetCp) {
    status = "WARNING";
    advice.push(`Your mix has ${scaledCp.toFixed(1)}% CP. It is acceptable, but slightly below the ideal target of ${target.targetCp}% for a ${stage} pig.`);
    advice.push(`👉 Consider adding 2-3kg more Soya to reach the optimal level.`);
  } else {
    status = "GOOD";
    advice.push(`Excellent! Your mix has ${scaledCp.toFixed(1)}% CP, hitting the target for a ${stage} pig.`);
  }

  // Check Ingredient Limits
  ingredientBreakdown.forEach(ing => {
    const dbKey = Object.keys(INGREDIENT_DB).find(k => k.toLowerCase() === ing.name.toLowerCase());
    if (dbKey) {
      const max = INGREDIENT_DB[dbKey as keyof typeof INGREDIENT_DB].maxInclusion;
      if (ing.kg > max) {
        status = "WARNING";
        advice.push(`⚠️ Your ${ing.name} is very high (${ing.kg}kg). The maximum recommended is ${max}kg per 100kg. Too much ${ing.name} can cause digestive issues or imbalance.`);
      }
    }
  });

  // Calculate total feed to mix for the farmer
  let totalMixToMake = 100;
  if (totalKg > 0) {
    // If the farmer is making a specific batch (e.g. 50kg), we tell them how many days it will last
    totalMixToMake = totalKg; 
  }

  return { 
    status, 
    scaledCp: scaledCp.toFixed(1), 
    targetCp: target.targetCp, 
    stage, 
    advice,
    dailyFeedPerPig: dailyFeedPerPig.toFixed(2),
    totalDailyFeedNeeded: totalDailyFeedNeeded.toFixed(1),
    batchLastsDays: (totalMixToMake / totalDailyFeedNeeded).toFixed(1)
  };
}