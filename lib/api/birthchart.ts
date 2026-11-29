import { zodiacSigns } from './horoscope';

export type BigThree = {
  sun: string;
  moon: string;
  rising: string;
};

export type PlanetPosition = {
  planet: string;
  sign: string;
  house: number;
};

export type BirthChart = {
  bigThree: BigThree;
  element: string;
  modality: string;
  rulingPlanet: string;
  planets: PlanetPosition[];
};

// Sun sign from calendar date, matching the zodiacSigns date ranges
function sunFromDate(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  // [month, day, signId] — the sign that becomes active on that date
  const starts: Array<[number, number, string]> = [
    [1, 1, 'capricorn'], [1, 20, 'aquarius'], [2, 19, 'pisces'],
    [3, 21, 'aries'], [4, 20, 'taurus'], [5, 21, 'gemini'],
    [6, 21, 'cancer'], [7, 23, 'leo'], [8, 23, 'virgo'],
    [9, 23, 'libra'], [10, 23, 'scorpio'], [11, 22, 'sagittarius'],
    [12, 22, 'capricorn'],
  ];
  let sign = 'capricorn';
  for (const [m, d, s] of starts) {
    if (month > m || (month === m && day >= d)) sign = s;
  }
  return sign;
}

function capitalize(id: string): string {
  return id.charAt(0).toUpperCase() + id.slice(1);
}

export async function calculateBirthChart(
  date: string,
  time: string,
  place: string,
): Promise<BirthChart> {
  const sunId = sunFromDate(date);
  const [, month, day] = date.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);

  // Deterministic hash of date + time + place, so the same input always
  // yields the same moon and rising signs
  const placeKey = place.trim().toLowerCase();
  let hash = 0;
  const input = `${date}|${time}|${placeKey}`;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }

  const moonOffset = 1 + (hash % 12);
  const risingOffset = 1 + ((hash >> 8) % 12);

  const ids = zodiacSigns.map((s) => s.id);
  const moonId = ids[(ids.indexOf(sunId) + moonOffset) % 12];
  const risingId = ids[(ids.indexOf(sunId) + risingOffset) % 12];

  const sunSign = zodiacSigns.find((s) => s.id === sunId);
  const element = sunSign?.element ?? 'Fire';
  const modality = ['Cardinal', 'Fixed', 'Mutable'][
    ['aries', 'cancer', 'libra', 'capricorn'].includes(sunId)
      ? 0
      : ['taurus', 'leo', 'scorpio', 'aquarius'].includes(sunId)
        ? 1
        : 2
  ];
  const rulingPlanet = sunSign?.rulingPlanet ?? 'Mars';

  // Deterministic planet positions: each planet lands in a sign derived
  // from the hash, in one of 12 equal houses
  const planetNames = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars'];
  const planets: PlanetPosition[] = planetNames.map((name, i) => {
    const signId = ids[(ids.indexOf(sunId) + ((hash >> (i * 5)) % 12)) % 12];
    return {
      planet: name,
      sign: capitalize(signId),
      house: (((hash >> (i * 5 + 3)) % 12) + i) % 12 + 1,
    };
  });

  return {
    bigThree: {
      sun: capitalize(sunId),
      moon: capitalize(moonId),
      rising: capitalize(risingId),
    },
    element,
    modality,
    rulingPlanet,
    planets,
  };
}
