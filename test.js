import fs from 'fs';
import path from 'path';
import { runForecaster } from './src/index.js';

// Setup fake environment
const testDir = path.join(process.cwd(), 'fake_test_dir');
if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir);
}

// Create some fake files
const file1 = path.join(testDir, 'app.js');
const file2 = path.join(testDir, 'README.md');

fs.writeFileSync(file1, 'console.log("Hello World");\n'.repeat(100), 'utf-8');
fs.writeFileSync(file2, '# Test Project\n\nThis is a test project with some documentation.\n'.repeat(50), 'utf-8');

// Set a test config so inquirer doesn't block the test
const configPath = path.join(process.env.HOME || process.env.USERPROFILE, '.pre-task-forecaster.json');
fs.writeFileSync(configPath, JSON.stringify({ tier: 'Pro' }), 'utf-8');

console.log('Running test forecaster...');

runForecaster('Refactor the app.js file to use classes instead of simple console.logs', testDir)
  .then(() => {
    console.log('Test completed successfully.');
    // Cleanup
    fs.unlinkSync(file1);
    fs.unlinkSync(file2);
    fs.rmdirSync(testDir);
    process.exit(0);
  })
  .catch(err => {
    console.error('Test failed:', err);
    process.exit(1);
  });
