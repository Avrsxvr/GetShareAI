const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

async function run() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await response.json();
        const models = data.models.map(m => m.name);
        fs.writeFileSync('models.json', JSON.stringify(models, null, 2), 'utf-8');
    } catch (e) {
        console.error(e);
    }
}
run();
