export const runtime = "nodejs";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return Response.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return Response.json({ error: "Only PDF files are supported." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const pdfParse = require("pdf-parse");
    const data = await pdfParse(buffer);

    const text = (data.text || "").trim();

    if (!text) {
      return Response.json({ error: "No readable text found in the PDF." }, { status: 422 });
    }

    return Response.json({ text });
  } catch (error) {
    console.error("❌ PDF ERROR:", error);
    return Response.json({ error: "Failed to parse PDF." }, { status: 500 });
  }
}