import fs from 'fs';
import path from 'path';
import { glob } from 'glob';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { encoding_for_model } from 'tiktoken';
import os from 'os';

const CONFIG_PATH = path.join(os.homedir(), '.pre-task-forecaster.json');

const SUBSCRIPTION_TIERS = {
  Free: { name: 'Free', budget: 5.00 },        // ~$5 equivalent quota
  Pro: { name: 'Pro', budget: 20.00 },         // ~$20 equivalent quota
  'Max 20x': { name: 'Max 20x', budget: 100.00 } // ~$100 equivalent quota
};

// Assuming GPT-4o pricing
const COST_PER_1M_INPUT = 5.00;
const COST_PER_1M_OUTPUT = 15.00;

function getConfig() {
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    } catch (e) {
      return null;
    }
  }
  return null;
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
}

async function getSubscriptionTier() {
  let config = getConfig();
  if (config && config.tier && SUBSCRIPTION_TIERS[config.tier]) {
    return SUBSCRIPTION_TIERS[config.tier];
  }

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'tier',
      message: 'Select your subscription tier:',
      choices: ['Free', 'Pro', 'Max 20x'],
    }
  ]);

  saveConfig({ tier: answer.tier });
  return SUBSCRIPTION_TIERS[answer.tier];
}

export async function runForecaster(prompt, dir) {
  console.log(chalk.cyan(`\n🔍 Scanning directory: ${dir}`));

  const tier = await getSubscriptionTier();

  // Find all relevant text files, excluding node_modules and .git
  const files = await glob('**/*.{js,ts,jsx,tsx,md,py,json,txt,html,css,yml,yaml}', {
    cwd: dir,
    ignore: ['**/node_modules/**', '**/.git/**', '**/dist/**', '**/build/**'],
    absolute: true
  });

  let totalTokens = 0;
  let filesTouched = files.length;
  let enc = encoding_for_model('gpt-4o');

  // Count prompt tokens
  const promptTokens = enc.encode(prompt).length;
  totalTokens += promptTokens;

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf-8');
      totalTokens += enc.encode(content).length;
    } catch (err) {
      // Ignore files that cannot be read
    }
  }
  
  enc.free();

  // Assume a fixed output size for forecasting
  const estimatedOutputTokens = 1000;
  
  const inputCost = (totalTokens / 1_000_000) * COST_PER_1M_INPUT;
  const outputCost = (estimatedOutputTokens / 1_000_000) * COST_PER_1M_OUTPUT;
  const totalCost = inputCost + outputCost;
  
  const percentageOfBudget = (totalCost / tier.budget) * 100;

  console.log(chalk.bgBlue.white.bold('\n --- 📊 FORECAST DASHBOARD --- \n'));
  
  console.log(`${chalk.bold('Tier:')}          ${chalk.green(tier.name)} (Budget: $${tier.budget.toFixed(2)})`);
  console.log(`${chalk.bold('Files Scanned:')} ${chalk.yellow(filesTouched)}`);
  console.log(`${chalk.bold('Input Tokens:')}  ${chalk.magenta(totalTokens.toLocaleString())}`);
  console.log(`${chalk.bold('Output Tokens:')} ${chalk.magenta(estimatedOutputTokens.toLocaleString())} (estimated)`);
  console.log();
  
  const costColor = totalCost > 1 ? chalk.red : chalk.green;
  console.log(`${chalk.bold('Raw API Cost:')}  ${costColor(`$${totalCost.toFixed(4)}`)}`);

  const pctColor = percentageOfBudget > 5 ? chalk.red : (percentageOfBudget > 1 ? chalk.yellow : chalk.green);
  console.log(`${chalk.bold('Account Cost:')}  ${pctColor(`${percentageOfBudget.toFixed(4)}%`)} of monthly quota`);
  
  console.log('\n---------------------------------\n');

  if (percentageOfBudget > 10) {
    console.log(chalk.red.bold('⚠️  WARNING: This prompt will consume a huge portion of your quota! Consider reducing context.'));
  } else if (percentageOfBudget > 2) {
    console.log(chalk.yellow.bold('⚠️  CAUTION: Moderate quota impact. Proceed carefully.'));
  } else {
    console.log(chalk.green.bold('✅ Safe to proceed. Minimal quota impact.'));
  }
  console.log();
}
