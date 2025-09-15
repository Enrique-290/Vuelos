import { NextRequest, NextResponse } from "next/server";
import { amadeusSearch } from "@/lib/providers/amadeus";
import { normalizeAmadeus } from "@/lib/normalize";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Validación mínima
    if (!body?.origin || !body?.destination || !body?.departureDate || !body?.adults) {
      return NextResponse.json({ error: "Parámetros incompletos" }, { status: 400 });
    }

    const [ama] = await Promise.all([
      amadeusSearch(body),
      // Aquí podrás sumar otros proveedores en paralelo
    ]);

    const offers = [
      ...normalizeAmadeus(ama),
    ];

    return NextResponse.json({ offers });
  } catch (e:any) {
    return NextResponse.json({ error: e.message ?? "Error en búsqueda" }, { status: 500 });
  }
}
