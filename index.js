
```javascript
const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

// Simple Caesar cipher implementation
function caesarEncrypt(text, shift) {
  return text
    .split("")
    .map((char) => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const base = code >= 65 && code <= 90 ? 65 : 97;
        return String.fromCharCode(((code - base + shift) % 26) + base);
      }
      return char;
    })
    .join("");
}

function caesarDecrypt(text, shift) {
  return caesarEncrypt(text, -shift);
}

// Function to crack Caesar cipher using Claude
async function crackCaesarWithClaude(encryptedText) {
  const conversationHistory = [];

  console.log("\n🔍 Analizando texto cifrado con Claude AI...\n");

  // First turn: ask Claude to analyze the encrypted text
  const initialMessage = `I have a Caesar cipher encrypted text: "${encryptedText}"

Please analyze this text and help me determine the shift value used in the Caesar cipher. 
Consider:
1. Common letter frequencies in English
2. Common words and patterns
3. Try different shift values mentally
4. Provide your best guess for the shift value

Please respond with:
- Your analysis of the encrypted text
- The most likely shift value (0-25)
- What the decrypted text might be`;

  conversationHistory.push({
    role: "user",
    content: initialMessage,
  });

  let response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: conversationHistory,
  });

  let assistantMessage = response.content[0].text;
  console.log("Claude's Analysis:\n" + assistantMessage + "\n");

  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  // Extract the shift value from Claude's response
  const shiftMatch = assistantMessage.match(/shift[^0-9]*(\d+)/i);
  let suggestedShift = shiftMatch ? parseInt(shiftMatch[1]) : 3;

  // Test the suggested shift
  const testDecrypted = caesarDecrypt(encryptedText, suggestedShift);

  // Second turn: verify the decryption
  const verificationMessage = `I've decrypted the text using shift value ${suggestedShift}: "${testDecrypted}"

Does this look like valid English text? If not, what shift value would you suggest instead?
Consider trying shifts of 1, 2, 5, 7, 13, 17, or 23 if the current one doesn't work.`;

  conversationHistory.push({
    role: "user",
    content: verificationMessage,
  });

  response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: conversationHistory,
  });

  assistantMessage = response.content[0].text;
  console.log("Claude's Verification:\n" + assistantMessage + "\n");

  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  // Try to extract a new shift if suggested
  const newShiftMatch = assistantMessage.match(/shift[^0-9]*(\d+)/i);
  if (newShiftMatch) {
    suggestedShift = parseInt(newShiftMatch[1]);
  }

  // Final decryption with the best shift value
  const finalDecrypted = caesarDecrypt(encryptedText, suggestedShift);

  // Third turn: get final confirmation
  const finalMessage = `The decrypted text is: "${finalDecrypted}"

Is this the correct decryption? Confirm that this is valid English text.`;

  conversationHistory.push({
    role: "user",
    content: finalMessage,
  });

  response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 512,
    messages: conversationHistory,
  });

  assistantMessage = response.content[0].text;
  console.log("Claude's Final Confirmation:\n" + assistantMessage + "\n");

  return {
    shiftValue: suggestedShift,
    decryptedText: finalDecrypted,
    analysis: conversationHistory,
  };
}

async function main() {
  console.log("🔐 Caesar Cipher Encoder/Decoder with Claude AI\n");
  console.log("=" + "=".repeat(49) + "\n");

  // Demo 1: Encrypt a message
  const originalText = "Hello World from Node.js";
  const shiftValue = 5;

  console.log(`📝 Original text: "${originalText}"`);
  console.log(`🔑 Shift value: ${shiftValue}\n`);

  const encryptedText = caesarEncrypt(originalText, shiftValue);
  console.log(`🔒 Encrypted text: "${encryptedText}"\n`);

  // Demo 2: Use Claude to help crack another cipher
  const encryptedMessage = "Khoor Zruog";

  console.log("=" + "=".repeat(49) + "\n");
  console.log(
    `\n📨 Attempting to crack encrypted message: "${encryptedMessage}"`
  );

  try {
    const result = await crackCaesarWithClaude(encryptedMessage);
    console.log("=" + "=".repeat(49));
    console.log("\n✅ Successfully decrypted!");
    console.log(`🔓 Decrypted text: "${result.decryptedText}"`);
    console.log(`🔑 Shift value used: ${result.