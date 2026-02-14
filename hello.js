/**
 * @fileoverview Enhanced greeting module with multiple styles and modern JavaScript features
 * @author Claude
 * @version 2.0.0
 */

/**
 * Predefined greeting styles with their configurations
 */
const GREETING_STYLES = {
  casual: { greeting: 'Hey', punctuation: '!' },
  formal: { greeting: 'Good day', punctuation: '.' },
  friendly: { greeting: 'Hi there', punctuation: '!' },
  professional: { greeting: 'Greetings', punctuation: '.' },
  enthusiastic: { greeting: 'Hello', punctuation: '!!!' }
};

/**
 * Time-based greeting generator
 */
const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
};

/**
 * Validates and sanitizes input parameters
 * @param {string} input - The input to validate
 * @param {string} defaultValue - Default value if input is invalid
 * @returns {string} Sanitized input
 */
const validateAndSanitize = (input, defaultValue) => {
  if (typeof input !== 'string') {
    throw new TypeError(`Expected string, got ${typeof input}`);
  }
  return input.trim() || defaultValue;
};

/**
 * Generates a personalized greeting message with enhanced options
 * @param {Object} options - Configuration object
 * @param {string} [options.name='World'] - The name to greet
 * @param {string} [options.greeting='Hello'] - Custom greeting text
 * @param {string} [options.style] - Predefined greeting style
 * @param {boolean} [options.timeBased=false] - Use time-based greeting
 * @param {boolean} [options.uppercase=false] - Convert to uppercase
 * @returns {string} The formatted greeting message
 * @throws {TypeError} When parameters are invalid
 */
const createGreeting = ({
  name = 'World',
  greeting = 'Hello',
  style,
  timeBased = false,
  uppercase = false
} = {}) => {
  let finalGreeting = greeting;
  let punctuation = '!';

  // Apply style if specified
  if (style && GREETING_STYLES[style]) {
    finalGreeting = GREETING_STYLES[style].greeting;
    punctuation = GREETING_STYLES[style].punctuation;
  }

  // Override with time-based greeting if requested
  if (timeBased) {
    finalGreeting = getTimeBasedGreeting();
  }

  // Validate and sanitize inputs
  const sanitizedName = validateAndSanitize(name, 'World');
  const sanitizedGreeting = validateAndSanitize(finalGreeting, 'Hello');

  let message = `${sanitizedGreeting}, ${sanitizedName}${punctuation}`;

  return uppercase ? message.toUpperCase() : message;
};

/**
 * Creates multiple greetings for different people
 * @param {string[]} names - Array of names to greet
 * @param {Object} options - Greeting options
 * @returns {string[]} Array of greeting messages
 */
const createMultipleGreetings = (names = ['World'], options = {}) => {
  if (!Array.isArray(names)) {
    throw new TypeError('Names must be an array');
  }

  return names.map(name => createGreeting({ ...options, name }));
};

/**
 * Displays a greeting message to the console with color support
 * @param {Object} options - Greeting options
 * @param {boolean} [options.colorful=false] - Add ANSI color codes
 */
const sayHello = (options = {}) => {
  try {
    const message = createGreeting(options);

    if (options.colorful) {
      // Add some color to the output
      console.log(`\x1b[32m${message}\x1b[0m`); // Green text
    } else {
      console.log(message);
    }
  } catch (error) {
    console.error('\x1b[31mError creating greeting:\x1b[0m', error.message);
  }
};

/**
 * Interactive greeting that prompts for user input (Node.js only)
 * @returns {Promise<void>}
 */
const interactiveGreeting = async () => {
  if (typeof process !== 'undefined' && process.stdout) {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    return new Promise((resolve) => {
      rl.question('What\'s your name? ', (name) => {
        sayHello({ name, style: 'friendly', colorful: true });
        rl.close();
        resolve();
      });
    });
  }
};

// Enhanced default execution with multiple examples
if (require.main === module) {
  console.log('=== Greeting Module Demo ===\n');

  // Basic greeting
  sayHello();

  // Different styles
  console.log('\nDifferent styles:');
  Object.keys(GREETING_STYLES).forEach(style => {
    sayHello({ name: 'Developer', style, colorful: true });
  });

  // Time-based greeting
  console.log('\nTime-based greeting:');
  sayHello({ name: 'User', timeBased: true });

  // Multiple greetings
  console.log('\nMultiple greetings:');
  const greetings = createMultipleGreetings(['Alice', 'Bob', 'Charlie'], { style: 'casual' });
  greetings.forEach(greeting => console.log(greeting));
}

// Export functions for module usage (ES5 for compatibility)
module.exports = {
  createGreeting,
  createMultipleGreetings,
  sayHello,
  interactiveGreeting,
  GREETING_STYLES,
  getTimeBasedGreeting
};
