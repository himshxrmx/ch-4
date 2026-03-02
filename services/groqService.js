const OpenAI = require('openai');

// Point the SDK to GroqCloud's servers!
const openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1", // 👈 Groq's API URL
});

async function analyzeClassroomImage(base64Image) {
    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
    const mimeType = "image/jpeg"; 

    try {
        const response = await openai.chat.completions.create({
            model: "meta-llama/llama-4-scout-17b-16e-instruct", // 👈 UPDATE THIS LINE
            messages: [
                // ... the rest of your code stays exactly the same
                {
                    role: "user",
                    content: [
                        { 
                            type: "text", 
                            text: "Analyze this classroom image. Count the total number of students. Detect the facial expression of each student and provide a count for the following emotions: happy, neutral, bored, sad, angry, and surprised. Ensure the sum of these emotions equals the total number of students. You MUST reply ONLY with a raw, valid JSON object matching exactly this format: {\"total_students\": 0, \"happy\": 0, \"neutral\": 0, \"bored\": 0, \"sad\": 0, \"angry\": 0, \"surprised\": 0}." 
                        },
                        { 
                            type: "image_url", 
                            image_url: { 
                                url: `data:${mimeType};base64,${cleanBase64}` 
                            } 
                        }
                    ]
                }
            ],
            temperature: 0.1, 
        });

        let responseText = response.choices[0].message.content.trim();
        
        if (responseText.startsWith("```json")) {
            responseText = responseText.replace(/^```json/, "").replace(/```$/, "").trim();
        }

        return JSON.parse(responseText);

    } catch (error) {
        console.error("Groq API Error:", error);
        throw new Error("Failed to analyze image with Groq.");
    }
}

module.exports = { analyzeClassroomImage };