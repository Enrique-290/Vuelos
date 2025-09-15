const AMADEUS_URL = "https://test.api.amadeus.com";

async function amadeusToken(): Promise<string> {
  const res = await fetch(`${AMADEUS_URL}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.AMADEUS_KEY!,
      client_secret: process.env.AMADEUS_SECRET!
    })
  });
  if (!res.ok) throw new Error(`Amadeus token ${res.status}`);
  const json = await res.json();
  return json.access_token as string;
}

export async function amadeusSearch(params: {
  origin: string; destination: string; departureDate: string;
  returnDate?: string; adults: number; cabin?: string; currency?: string;
}) {
  const token = await amadeusToken();
  const url = new URL(`${AMADEUS_URL}/v2/shopping/flight-offers`);
  url.searchParams.set("originLocationCode", params.origin);
  url.searchParams.set("destinationLocationCode", params.destination);
  url.searchParams.set("departureDate", params.departureDate);
  if (params.returnDate) url.searchParams.set("returnDate", params.returnDate);
  url.searchParams.set("adults", String(params.adults));
  if (params.cabin) url.searchParams.set("travelClass", params.cabin);
  url.searchParams.set("currencyCode", params.currency ?? "MXN");
  url.searchParams.set("nonStop", "false");
  url.searchParams.set("max", "50");

  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Amadeus search ${res.status}`);
  return res.json();
}
