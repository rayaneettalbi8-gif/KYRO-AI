export default async (request) => {
  if (request.method !== "POST") {
    return new Response("Méthode non autorisée", { status: 405 });
  }

  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return Response.json({ error: "Message invalide" }, { status: 400 });
    }

    const apiKey = Netlify.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return Response.json(
        { error: "Clé API non configurée sur Netlify" },
        { status: 500 }
      );
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-6-mini",
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "Erreur OpenAI" },
        { status: response.status }
      );
    }

    const reply =
      data.output
        ?.flatMap(item => item.content || [])
        .find(item => item.type === "output_text")?.text
      || "Je n'ai pas reçu de réponse.";

    return Response.json({ reply });
  } catch {
    return Response.json(
      { error: "Erreur du serveur KYRO AI" },
      { status: 500 }
    );
  }
};
