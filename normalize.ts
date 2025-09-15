import type { Offer, Itinerary, Segment, Leg } from "@/lib/types";

function parseISODurationToMin(iso?: string) {
  if (!iso) return 0;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  const h = m?.[1] ? parseInt(m[1]) : 0;
  const mm = m?.[2] ? parseInt(m[2]) : 0;
  return h*60 + mm;
}

function buildDedupeKey(itins: any[], cabin: string) {
  const legs = itins.flatMap((it:any)=>it.segments.flatMap((s:any)=>s.legs));
  const sig = legs.map((l:any)=>
    `${l.marketingCarrier}${l.flightNumber}_${l.origin}${l.destination}_${l.depTime.slice(0,15)}`
  ).join("|");
  return `${sig}_${cabin}`;
}

export function normalizeAmadeus(amadeusJson: any): Offer[] {
  const dict = new Map<string, Offer>();
  const offers: Offer[] = [];

  for (const o of amadeusJson.data ?? []) {
    const itineraries: Itinerary[] = (o.itineraries ?? []).map((it: any) => {
      const segments: Segment[] = (it.segments ?? []).map((s: any) => {
        const leg: Leg = {
          origin: s.departure.iataCode,
          destination: s.arrival.iataCode,
          depTime: s.departure.at,
          arrTime: s.arrival.at,
          marketingCarrier: s.carrierCode,
          operatingCarrier: s.operating?.carrierCode,
          flightNumber: s.number,
          aircraft: s.aircraft?.code,
          durationMinutes: parseISODurationToMin(s.duration)
        };
        return { legs: [leg] };
      });
      return {
        segments,
        totalDurationMinutes: parseISODurationToMin(it.duration)
      };
    });

    const price = {
      currency: o.price.currency,
      total: Number(o.price.total),
      base: Number(o.price.base ?? o.price.total),
      taxes: Number(o.price.fees?.reduce((a:any,f:any)=>a+Number(f.amount),0) || 0)
    };

    const fare = {
      cabin: (o.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.cabin || 'ECONOMY'),
      refundable: undefined,
      changeable: undefined
    };

    const key = buildDedupeKey(itineraries, fare.cabin as string);
    const offer: Offer = {
      id: `ama_${o.id}`,
      provider: 'amadeus',
      providerOfferId: o.id,
      itineraries, fare: fare as any, price,
      score: 0, dedupeKey: key
    };

    const prev = dict.get(key);
    if (!prev) { dict.set(key, offer); offers.push(offer); }
    else if (offer.price.total < prev.price.total) {
      Object.assign(prev, offer);
    }
  }

  for (const ofr of offers) {
    const mins = ofr.itineraries.reduce((a,i)=>a+i.totalDurationMinutes,0);
    ofr.score = Math.round( (100000/Math.max(ofr.price.total,1)) + (1000/Math.max(mins,1)) );
  }
  return offers.sort((a,b)=>b.score-a.score);
}
