export async function POST(req) {
  try {
    const { question, pdfText } = await req.json();

    if (!question || !question.trim()) {
      return Response.json({ answer: "Please enter a question." }, { status: 400 });
    }

    if (!pdfText || pdfText.length < 20) {
      return Response.json({ answer: "PDF text is too small or empty." }, { status: 400 });
    }

    // 🔥 STRONG PROMPT
    const prompt = `
You are an AI Study Assistant.

ONLY use the PDF content below.

PDF CONTENT:
${pdfText}

USER QUESTION:
${question}

TASK:
Extract the answer STRICTLY from PDF.

If asking for topics:
→ List actual headings or concepts from PDF.

FORMAT:
Definition:
Key Points:
Example:
Applications:
Follow-up Questions:
`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3-70b-8192",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Groq API error:", response.status, errorBody);
      return Response.json({ answer: "AI provider failed to respond." }, { status: 502 });
    }

    const data = await response.json();
    const aiAnswer = data?.choices?.[0]?.message?.content;

    return Response.json({
      answer: aiAnswer || "No answer returned by AI model.",
    });
  } catch (error) {
    console.error(error);
    return Response.json({ answer: "Error processing request" }, { status: 500 });
  }
}