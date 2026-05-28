#!/usr/bin/env node

import { Command } from 'commander';
import { runForecaster } from '../src/index.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('pre-task-forecaster')
  .description('Forecast context size and API cost before starting an LLM task')
  .argument('<prompt>', 'The prompt string you plan to use')
  .option('-d, --dir <directory>', 'Directory to scan (defaults to current directory)', process.cwd())
  .action(async (prompt, options) => {
    try {
      await runForecaster(prompt, options.dir);
    } catch (err) {
      console.error(chalk.red('\nError running forecaster:'), err.message);
      process.exit(1);
    }
  });

program.parse();
