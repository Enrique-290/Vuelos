'use client';

import { useState } from 'react';

export default function Home() {
  const [form, setForm] = useState({
    origin: 'MEX', destination: 'CUN',
    departureDate: new Date().toISOString().slice(0,10),
    adults: 1, cabin: 'ECONOMY', currency: 'MXN'
  });
  const [loading, setLoading] = useState(false);
  const [offers, setOffers] = useState<any[]>([]);
  const [error, setError] = useState<string|undefined>();

  const onChange = (e:any) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  const search = async () => {
    setLoading(true); setError(undefined);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: form.origin.toUpperCase(),
          destination: form.destination.toUpperCase(),
          departureDate: form.departureDate,
          adults: Number(form.adults),
          cabin: form.cabin,
          currency: form.currency
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Error de búsqueda');
      setOffers(json.offers || []);
    } catch (e:any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: '0 auto', fontFamily: 'system-ui' }}>
      <h1>Buscador de Vuelos – MVP</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, alignItems: 'end' }}>
        <div><label>Origen</label><input name="origin" value={form.origin} onChange={onChange} /></div>
        <div><label>Destino</label><input name="destination" value={form.destination} onChange={onChange} /></div>
        <div><label>Salida</label><input type="date" name="departureDate" value={form.departureDate} onChange={onChange} /></div>
        <div><label>Adultos</label><input type="number" name="adults" min={1} value={form.adults} onChange={onChange} /></div>
        <div><label>Cabina</label>
          <select name="cabin" value={form.cabin} onChange={onChange}>
            <option>ECONOMY</option><option>PREMIUM_ECONOMY</option>
            <option>BUSINESS</option><option>FIRST</option>
          </select>
        </div>
        <div><button onClick={search} disabled={loading} style={{ padding: '8px 12px' }}>{loading ? 'Buscando…' : 'Buscar'}</button></div>
      </div>

      {error && <p style={{ color: 'crimson', marginTop: 12 }}>⚠️ {error}</p>}

      <ul style={{ marginTop: 16, padding: 0, listStyle: 'none', display: 'grid', gap: 12 }}>
        {offers.map((o:any) => (
          <li key={o.id} style={{ border: '1px solid #ddd', borderRadius: 12, padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{o.provider.toUpperCase()} · {o.price.total} {o.price.currency}</strong>
              <span>ID {o.providerOfferId}</span>
            </div>
            {o.itineraries.map((it:any, idx:number) => (
              <div key={idx} style={{ marginTop: 8, fontSize: 14 }}>
                {it.segments.flatMap((s:any)=>s.legs).map((l:any,i:number)=>(
                  <div key={i}>
                    {l.origin} → {l.destination} · {l.marketingCarrier}{l.flightNumber} · {new Date(l.depTime).toLocaleString()} → {new Date(l.arrTime).toLocaleString()}
                  </div>
                ))}
              </div>
            ))}
          </li>
        ))}
      </ul>
    </main>
  );
}
