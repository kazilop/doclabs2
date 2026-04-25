import React from "react";
import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { auth } from "@/lib/auth";
import { LaboratoryPassportDocument } from "@/lib/pdf/laboratory-passport-document";
import { getLaboratoryPassportData } from "@/lib/server/laboratory-passport-data";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await ctx.params;

  const passport = await getLaboratoryPassportData(session.user, id);
  if (!passport) {
    return new NextResponse("Not found", { status: 404 });
  }

  // renderToBuffer ожидает корень <Document>; обёртка с кастомными props не совпадает с типами пакета.
  const buffer = await renderToBuffer(
    React.createElement(LaboratoryPassportDocument, passport) as Parameters<typeof renderToBuffer>[0]
  );
  const downloadName = `pasport-lab-${passport.fileSafeName}.pdf`;

  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="passport-lab.pdf"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
    },
  });
}
