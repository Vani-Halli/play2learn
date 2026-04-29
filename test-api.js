// Simple test script to verify the Ollama integration
const fetch = require('node-fetch');

async function testAPI() {
  console.log('Testing Ollama question generation API...\n');
  
  try {
    const response = await fetch('http://localhost:5000/api/generate-questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        subject: 'Aptitude',
        difficulty: 1,
        count: 3
      })
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ API Error:', error);
      return;
    }

    const data = await response.json();
    console.log('✅ Success! Generated questions:\n');
    console.log(JSON.stringify(data, null, 2));
    
    console.log('\n📊 Summary:');
    console.log(`- Subject: ${data.subject}`);
    console.log(`- Difficulty: ${data.difficulty}`);
    console.log(`- Questions generated: ${data.count}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure:');
    console.log('1. Backend server is running on port 5000');
    console.log('2. Ollama is running (ollama serve)');
    console.log('3. llama3.2 model is available (ollama list)');
  }
}

testAPI();

// Made with Bob
