export type Leg = {
  origin: string; destination: string;
  depTime: string; arrTime: string;
  marketingCarrier: string; operatingCarrier?: string;
  flightNumber: string; aircraft?: string; durationMinutes: number;
};

export type Segment = {
  legs: Leg[];
  technicalStops?: number;
};

export type Itinerary = {
  segments: Segment[];
  totalDurationMinutes: number;
};

export type FareDetail = {
  cabin: 'ECONOMY'|'PREMIUM_ECONOMY'|'BUSINESS'|'FIRST';
  baggage?: { pieces?: number; weightKg?: number };
  fareBasis?: string;
  refundable?: boolean; changeable?: boolean;
};

export type Price = {
  currency: string; total: number; base?: number; taxes?: number;
};

export type Offer = {
  id: string;
  provider: 'amadeus'|'skyscanner'|'duffel'|'tequila';
  providerOfferId: string;
  itineraries: Itinerary[];
  fare: FareDetail;
  price: Price;
  score: number;
  dedupeKey: string;
};
