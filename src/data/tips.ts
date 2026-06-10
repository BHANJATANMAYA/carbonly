export interface CarbonTip {
  id: string;
  category: 'transport' | 'electricity' | 'food' | 'waste';
  title: string;
  description: string;
  potentialSavingsKgCo2: number; // monthly savings
  difficulty: 'easy' | 'medium' | 'hard';
}

export const CARBON_TIPS: CarbonTip[] = [
  {
    id: 'tip-1',
    category: 'transport',
    title: 'Switch to Public Transport twice a week',
    description: 'Leave the car at home and commute by bus, metro, or train two days a week. Reduces road congestion and your travel footprint.',
    potentialSavingsKgCo2: 40,
    difficulty: 'easy'
  },
  {
    id: 'tip-2',
    category: 'transport',
    title: 'Carpool with colleagues',
    description: 'Share your daily commute with coworkers or neighbors. Halves fuel usage and cuts parking expenses.',
    potentialSavingsKgCo2: 55,
    difficulty: 'easy'
  },
  {
    id: 'tip-3',
    category: 'transport',
    title: 'Maintain optimum tire pressure',
    description: 'Keep tires inflated to the manufacturer recommended pressure. Improves fuel efficiency by up to 3% and extends tire life.',
    potentialSavingsKgCo2: 12,
    difficulty: 'easy'
  },
  {
    id: 'tip-4',
    category: 'electricity',
    title: 'Adjust AC thermostat by 1°C',
    description: 'Set your AC to 24-25°C instead of colder. Every degree higher saves around 6% of electricity consumption.',
    potentialSavingsKgCo2: 25,
    difficulty: 'easy'
  },
  {
    id: 'tip-5',
    category: 'electricity',
    title: 'Switch traditional bulbs to LEDs',
    description: 'Replace incandescent or halogen bulbs with energy-efficient LED light bulbs, which use 75% less energy.',
    potentialSavingsKgCo2: 18,
    difficulty: 'easy'
  },
  {
    id: 'tip-6',
    category: 'electricity',
    title: 'Unplug vampire appliances',
    description: 'Use smart power strips or unplug chargers, TVs, and microwave ovens when not in use. Phantom loads account for 5-10% of energy bills.',
    potentialSavingsKgCo2: 10,
    difficulty: 'easy'
  },
  {
    id: 'tip-7',
    category: 'food',
    title: 'Adopt one plant-based day a week',
    description: 'Go vegetarian or vegan for one full day each week (e.g. Meatless Mondays). Animal agriculture accounts for significant methane emissions.',
    potentialSavingsKgCo2: 30,
    difficulty: 'easy'
  },
  {
    id: 'tip-8',
    category: 'food',
    title: 'Reduce food waste and plan meals',
    description: 'Shop with a list, store food correctly, and reuse leftovers. Decomposing organic waste in landfills generates methane gas.',
    potentialSavingsKgCo2: 22,
    difficulty: 'easy'
  },
  {
    id: 'tip-9',
    category: 'food',
    title: 'Support local and seasonal produce',
    description: 'Buy vegetables and grains from local farmers markets. Reduces transport-related emissions (food miles) significantly.',
    potentialSavingsKgCo2: 15,
    difficulty: 'medium'
  },
  {
    id: 'tip-10',
    category: 'waste',
    title: 'Compost kitchen scraps',
    description: 'Turn fruit peels, vegetable ends, and coffee grounds into nutrient-rich soil. Diverts waste from methane-producing landfills.',
    potentialSavingsKgCo2: 14,
    difficulty: 'medium'
  },
  {
    id: 'tip-11',
    category: 'waste',
    title: 'Say no to single-use plastics',
    description: 'Switch to canvas shopping bags, glass water bottles, and reusable coffee mugs. Reduces plastic manufacturing and disposal footprints.',
    potentialSavingsKgCo2: 8,
    difficulty: 'easy'
  },
  {
    id: 'tip-12',
    category: 'waste',
    title: 'Set up home segregation bin',
    description: 'Strictly separate dry recyclables (paper, plastic, metal) from wet organic waste. Enhances recovery rates of circular materials.',
    potentialSavingsKgCo2: 12,
    difficulty: 'medium'
  }
];
