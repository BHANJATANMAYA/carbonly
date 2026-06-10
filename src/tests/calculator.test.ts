import { describe, it, expect } from 'vitest';
import { calculateFootprint } from '../data/emission-factors';

describe('Carbon Footprint Calculator Math', () => {
  it('correctly calculates emissions for a default/average profile', () => {
    const input = {
      vehicleType: 'petrol_car' as const,
      weeklyKmPrivate: 100,
      weeklyKmPublic: 20,
      monthlyFlightsHours: 0,
      monthlyKwh: 150,
      electricitySource: 'national_avg' as const,
      monthlyLpgCylinders: 1,
      dietType: 'meat_medium' as const,
      weeklyDiningOutCount: 2,
      weeklyWasteBags: 3,
      recyclingPercent: 20,
    };

    const result = calculateFootprint(input);

    // Verify sub-totals exist
    expect(result).toHaveProperty('transport');
    expect(result).toHaveProperty('electricity');
    expect(result).toHaveProperty('food');
    expect(result).toHaveProperty('waste');
    expect(result).toHaveProperty('grandTotalMonthlyKg');
    expect(result).toHaveProperty('grandTotalYearlyTonnes');

    // Expected transport = (100 * 4.33 * 0.17) + (20 * 4.33 * 0.03) + 0 = 73.61 + 2.598 = 76.2
    expect(result.transport.total).toBeCloseTo(76, 0);

    // Expected electricity = (150 * 0.71) + (1 * 35.6) = 106.5 + 35.6 = 142.1
    expect(result.electricity.total).toBeCloseTo(142, 0);

    // Expected food = (4.6 * 30.4) + (2 * 4.33 * 2.5) = 139.84 + 21.65 = 161.49
    expect(result.food.total).toBeCloseTo(161, 0);

    // Expected waste = weeklyWasteBags (3) * 5kg * 4.33 = 64.95kg total waste
    // recyclingPercent = 20%, so landfill waste = 51.96kg, recycled waste = 12.99kg
    // landfill emissions = 51.96 * 1.9 = 98.724 kg CO2
    // recycling offset = 12.99 * (1.9 - 0.3) = 20.784 kg CO2
    // wasteTotal = landfill emissions - (recycling offset * 0.2) = 98.724 - 4.1568 = 94.56 kg
    expect(result.waste.total).toBeCloseTo(95, 0);

    // Grand total
    const sum = result.transport.total + result.electricity.total + result.food.total + result.waste.total;
    expect(result.grandTotalMonthlyKg).toBe(sum);
    expect(result.grandTotalYearlyTonnes).toBe(Number(((sum * 12) / 1000).toFixed(2)));
  });

  it('calculates zero private transport footprint if bicycle is selected', () => {
    const input = {
      vehicleType: 'bicycle' as const,
      weeklyKmPrivate: 500,
      weeklyKmPublic: 0,
      monthlyFlightsHours: 0,
      monthlyKwh: 0,
      electricitySource: 'solar' as const,
      monthlyLpgCylinders: 0,
      dietType: 'vegan' as const,
      weeklyDiningOutCount: 0,
      weeklyWasteBags: 0,
      recyclingPercent: 100,
    };

    const result = calculateFootprint(input);
    expect(result.transport.privateVehicle).toBe(0);
    expect(result.electricity.grid).toBe(0);
  });
});
