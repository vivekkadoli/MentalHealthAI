const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const jwt = require('jsonwebtoken');

async function testAiEndpoint() {
  try {
    // Create a proper JWT token with the correct secret
    const token = jwt.sign({userId: '507f1f77bcf86cd799439011'}, 'hJwgthZnNFQS');
    console.log('Using token:', token);

    const response = await fetch('http://localhost:5001/api/ai/prompt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        prompt: 'I am feeling anxious today'
      })
    });

    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', data);
  } catch (error) {
    console.error('Error testing API:', error);
  }
}

testAiEndpoint();
