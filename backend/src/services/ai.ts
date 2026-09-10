export async function callAI(messages: { role: string; content: string}[]){
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-type": "application/json",
        },
        body: JSON.stringify({
            model: "openai/gpt-4o-mini",
            messages,
        }),
    });

    if(!response.ok){
        throw new Error(`Erreur OpenRouter: ${response.status}`);
    }

    const data = await response.json();
    return data;
}