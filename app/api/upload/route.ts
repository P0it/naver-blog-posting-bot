import { NextRequest, NextResponse } from "next/server";
import { processImage, parsePhotoFilename } from "@/lib/image";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("photos") as File[];

    if (files.length === 0) {
      return NextResponse.json({ error: "파일을 선택해주세요." }, { status: 400 });
    }

    const results = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const { filename, url } = await processImage(buffer, file.name);
      const { order, category } = parsePhotoFilename(file.name);

      results.push({
        id: crypto.randomUUID(),
        file: filename,
        url,
        caption: "",
        category,
        order,
      });
    }

    // Sort by order parsed from filename
    results.sort((a, b) => a.order - b.order);

    return NextResponse.json({ photos: results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "업로드 오류";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
