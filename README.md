# Aéreos – MVP buscador de vuelos (Next.js)

MVP listo para conectar **Amadeus Self-Service** y orquestar más proveedores (Skyscanner/Duffel/Tequila).
Incluye:
- API `/api/search` (búsqueda) y `/api/reprice` (reprecio stub)
- Normalizador y deduplicación básica
- Landing con formulario simple

## 1) Requisitos
- Node 18+
- Credenciales de Amadeus Self-Service (test o live)

## 2) Configuración
1. Copia `.env.example` a `.env.local` y coloca `AMADEUS_KEY` y `AMADEUS_SECRET`.
2. Instala dependencias:
   ```bash
   npm i
   npm run dev
   ```
3. Abre http://localhost:3000

## 3) Deploy en Vercel
1. Sube el repo a GitHub.
2. En Vercel: New Project → Importa el repo.
3. En *Environment Variables* agrega `AMADEUS_KEY` y `AMADEUS_SECRET`.
4. Deploy.

## 4) Próximos pasos
- Implementar `/api/reprice` real (Amadeus `/pricing`).
- Añadir proveedores (Skyscanner/Duffel/Tequila) en `app/api/search/route.ts` y crear `lib/providers/*` + normalizadores.
- Catálogo IATA (logos/nombres) y autocomplete de ciudades.
- Cache (Upstash/Redis) y métricas.
