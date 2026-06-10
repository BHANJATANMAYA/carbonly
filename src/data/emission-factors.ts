/**
 * Carbon footprint emission factors (in kg CO2 equivalents).
 * Source: IPCC, EPA, DEFRA, and local grid averages.
 */

export interface TransportFactor {
  label: string;
  factorKgCo2PerKm: number;
}

export const TRANSPORT_FACTORS: Record<string, TransportFactor> = {
  petrol_car: { label: 'Petrol Car (Medium)', factorKgCo2PerKm: 0.17 },
  diesel_car: { label: 'Diesel Car (Medium)', factorKgCo2PerKm: 0.16 },
  ev_car: { label: 'Electric Vehicle (Average grid)', factorKgCo2PerKm: 0.05 },
  hybrid_car: { label: 'Hybrid Car', factorKgCo2PerKm: 0.10 },
  motorbike: { label: 'Motorbike / Scooter', factorKgCo2PerKm: 0.08 },
  bus: { label: 'Public Bus', factorKgCo2PerKm: 0.03 },
  metro_train: { label: 'Metro / Local Train', factorKgCo2PerKm: 0.015 },
  bicycle: { label: 'Bicycle / Walking', factorKgCo2PerKm: 0.0 },
};

export interface ElectricityFactor {
  label: string;
  factorKgCo2PerKwh: number;
}

export const ELECTRICITY_FACTORS: Record<string, ElectricityFactor> = {
  coal_grid: { label: 'Coal-Heavy Grid', factorKgCo2PerKwh: 0.82 },
  national_avg: { label: 'National Grid Average', factorKgCo2PerKwh: 0.71 },
  green_mix: { label: 'Eco-Green Power Mix', factorKgCo2PerKwh: 0.25 },
  solar: { label: 'Solar Power (Rooftop / Clean)', factorKgCo2PerKwh: 0.0 },
};

export interface FoodFactor {
  label: string;
  factorKgCo2PerDay: number;
}

export const FOOD_FACTORS: Record<string, FoodFactor> = {
  meat_heavy: { label: 'Meat-Heavy Diet (Frequent beef/pork)', factorKgCo2PerDay: 7.2 },
  meat_medium: { label: 'Average Diet (Occasional poultry/fish/meat)', factorKgCo2PerDay: 4.6 },
  vegetarian: { label: 'Vegetarian (Dairy/eggs, no meat)', factorKgCo2PerDay: 3.2 },
  vegan: { label: 'Vegan (Strictly plant-based)', factorKgCo2PerDay: 2.1 },
};

export interface WasteFactor {
  label: string;
  factorKgCo2PerKg: number;
}

export const WASTE_FACTORS: Record<string, WasteFactor> = {
  landfill_waste: { label: 'General Household Waste (Landfill)', factorKgCo2PerKg: 1.9 },
  composted_organic: { label: 'Composted Organic Waste', factorKgCo2PerKg: 0.1 },
  recycled_materials: { label: 'Recycled Paper/Plastic/Metal', factorKgCo2PerKg: 0.3 },
};

export interface FootprintCalculationInput {
  // Transport
  vehicleType: keyof typeof TRANSPORT_FACTORS;
  weeklyKmPrivate: number;
  weeklyKmPublic: number;
  monthlyFlightsHours: number;

  // Energy
  monthlyKwh: number;
  electricitySource: keyof typeof ELECTRICITY_FACTORS;
  monthlyLpgCylinders: number; // 14.2kg standard cylinder (~35 kg CO2)

  // Food
  dietType: keyof typeof FOOD_FACTORS;
  weeklyDiningOutCount: number;

  // Waste
  weeklyWasteBags: number; // avg bag = 5kg
  recyclingPercent: number; // 0 to 100
}

export interface FootprintResult {
  transport: {
    privateVehicle: number;
    publicTransport: number;
    flights: number;
    total: number;
  };
  electricity: {
    grid: number;
    lpg: number;
    total: number;
  };
  food: {
    diet: number;
    diningOut: number;
    total: number;
  };
  waste: {
    landfill: number;
    recyclingSavings: number;
    total: number;
  };
  grandTotalMonthlyKg: number;
  grandTotalYearlyTonnes: number;
}

/**
 * Calculates monthly carbon footprint based on user habits.
 */
export function calculateFootprint(input: FootprintCalculationInput): FootprintResult {
  // 1. Transport
  const privateFactor = TRANSPORT_FACTORS[input.vehicleType]?.factorKgCo2PerKm ?? 0.17;
  const privateMonthly = privateFactor * (input.weeklyKmPrivate * 4.33); // 4.33 weeks per month
  const publicFactor = TRANSPORT_FACTORS['bus']?.factorKgCo2PerKm ?? 0.03; // average public transit
  const publicMonthly = publicFactor * (input.weeklyKmPublic * 4.33);
  const flightMonthly = input.monthlyFlightsHours * 90; // Avg flight emits ~90 kg CO2 per passenger hour

  const transportTotal = privateMonthly + publicMonthly + flightMonthly;

  // 2. Electricity / Energy
  const gridFactor = ELECTRICITY_FACTORS[input.electricitySource]?.factorKgCo2PerKwh ?? 0.71;
  const gridMonthly = input.monthlyKwh * gridFactor;
  const lpgMonthly = input.monthlyLpgCylinders * 35.6; // 35.6 kg CO2 per 14.2kg LPG cylinder

  const energyTotal = gridMonthly + lpgMonthly;

  // 3. Food
  const dietFactor = FOOD_FACTORS[input.dietType]?.factorKgCo2PerDay ?? 4.6;
  const dietMonthly = dietFactor * 30.4; // 30.4 days per month average
  const diningOutMonthly = input.weeklyDiningOutCount * 4.33 * 2.5; // ~2.5 kg CO2 per restaurant meal

  const foodTotal = dietMonthly + diningOutMonthly;

  // 4. Waste
  const totalWasteKgMonthly = input.weeklyWasteBags * 5 * 4.33; // 5kg per bag
  const recyclingRatio = input.recyclingPercent / 100;
  const landfillWasteKg = totalWasteKgMonthly * (1 - recyclingRatio);
  const recycledWasteKg = totalWasteKgMonthly * recyclingRatio;

  const landfillMonthly = landfillWasteKg * WASTE_FACTORS.landfill_waste.factorKgCo2PerKg;
  const recyclingSavingsMonthly = recycledWasteKg * (WASTE_FACTORS.landfill_waste.factorKgCo2PerKg - WASTE_FACTORS.recycled_materials.factorKgCo2PerKg);
  
  // Total waste emissions is landfill emissions. Recycling offsets some of it
  const wasteTotal = Math.max(0, landfillMonthly - recyclingSavingsMonthly * 0.2); // slight offset discount

  const grandTotalMonthlyKg = transportTotal + energyTotal + foodTotal + wasteTotal;
  const grandTotalYearlyTonnes = (grandTotalMonthlyKg * 12) / 1000;

  return {
    transport: {
      privateVehicle: Math.round(privateMonthly),
      publicTransport: Math.round(publicMonthly),
      flights: Math.round(flightMonthly),
      total: Math.round(transportTotal),
    },
    electricity: {
      grid: Math.round(gridMonthly),
      lpg: Math.round(lpgMonthly),
      total: Math.round(energyTotal),
    },
    food: {
      diet: Math.round(dietMonthly),
      diningOut: Math.round(diningOutMonthly),
      total: Math.round(foodTotal),
    },
    waste: {
      landfill: Math.round(landfillMonthly),
      recyclingSavings: Math.round(recyclingSavingsMonthly),
      total: Math.round(wasteTotal),
    },
    grandTotalMonthlyKg: Math.round(grandTotalMonthlyKg),
    grandTotalYearlyTonnes: Number(grandTotalYearlyTonnes.toFixed(2)),
  };
}

// Typical default input for clean calculations/initial state
export const DEFAULT_CALCULATION_INPUT: FootprintCalculationInput = {
  vehicleType: 'petrol_car',
  weeklyKmPrivate: 100,
  weeklyKmPublic: 20,
  monthlyFlightsHours: 0,
  monthlyKwh: 150,
  electricitySource: 'national_avg',
  monthlyLpgCylinders: 1,
  dietType: 'meat_medium',
  weeklyDiningOutCount: 2,
  weeklyWasteBags: 3,
  recyclingPercent: 20,
};
