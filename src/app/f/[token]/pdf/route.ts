import { NextResponse } from "next/server";
import { ucitajJavniDokument } from "@/lib/javniLink/javniDokument.server";
import { dokumentPdfFilename } from "@/lib/dokument/dokumentModel";
import { generateDokumentPdf } from "@/lib/pdf/generateDokumentPdf";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ token: string }> };

/** PDF dokumenta preko javnog linka (bez prijave). */
export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  const dok = await ucitajJavniDokument(token).catch(() => null);
  if (!dok) {
    return NextResponse.json({ error: "Dokument nije pronađen." }, { status: 404 });
  }

  try {
    const pdf = await generateDokumentPdf(dok.model, { watermark: dok.watermark });
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${dokumentPdfFilename(dok.model)}"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return NextResponse.json({ error: "Greška pri generisanju PDF-a." }, { status: 500 });
  }
}
