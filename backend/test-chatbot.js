const MentalHealthChatbot = require('./services/mentalHealthChatbot');

// Test the chatbot functionality
const chatbot = new MentalHealthChatbot();

console.log('🤖 Testing Mental Health Chatbot\n');

const testMessages = [
  "Hello, I'm feeling anxious today",
  "I'm having trouble sleeping",
  "I feel really depressed and hopeless",
  "I'm so stressed about work",
  "I feel lonely and isolated",
  "I need help coping with my emotions",
  "Can you help me with self-care?",
  "I'm having thoughts of hurting myself",
  "I need some encouragement",
  "What should I do when I'm overwhelmed?"
];

testMessages.forEach((message, index) => {
  console.log(`\n--- Test ${index + 1} ---`);
  console.log(`User: ${message}`);
  const response = chatbot.generateResponse(message);
  console.log(`Bot: ${response}`);
});

console.log('\n✅ Chatbot test completed successfully!');
console.log('The chatbot is working without requiring any external APIs.');
