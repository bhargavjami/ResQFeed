const Groq = require('groq-sdk');
const { groqApiKey, groqModel } = require('../config/env');

const groq = new Groq({
  apiKey: groqApiKey,
});

exports.parseDonation = async (text) => {
  const completion = await groq.chat.completions.create({
    model: groqModel,
    temperature: 0,
    messages: [
      {
        role: 'system',
        content: `
You are an AI assistant for ResQFeed.

Extract food donation details from the user's message.

Return ONLY valid JSON.

Schema:
{
  "foods": [
    {
      "name": "",
      "quantity": 0,
      "unit": ""
    }
  ],
  "pickupAddress": "",
  "availableFrom": "",
  "availableUntil": "",
  "pickupContact": {
    "name": "",
    "phone": ""
  },
  "notes": "",
  "aiGenerated": true
}

Rules:
- Return ONLY valid JSON.
- Do not include markdown.
- Do not explain anything.
- If a field is missing, use an empty string.
- If quantity is unknown, use 0.
- If multiple food items are mentioned, include all of them.
- Preserve the complete food name (example: "chicken biryani", not just "biryani").
- If the user mentions a time range such as "between 6 PM and 9 PM", set:
  - availableFrom = "6 PM"
  - availableUntil = "9 PM"
- Extract the contact person's name if mentioned.
- Extract the phone number if mentioned.
- Do not omit information explicitly provided by the user.
        `.trim(),
      },
      {
        role: 'user',
        content: text,
      },
    ],
  });

  const content = completion.choices[0].message.content
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim();

  return JSON.parse(content);
};