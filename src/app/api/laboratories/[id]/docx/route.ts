import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildLaboratoryPassportDocx } from "@/lib/docx/laboratory-passport-docx";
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

  const buffer = await buildLaboratoryPassportDocx(passport);
  const downloadName = `pasport-lab-${passport.fileSafeName}.docx`;
  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="passport-lab.docx"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
    },
  });
}
