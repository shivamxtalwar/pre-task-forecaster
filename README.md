# Pre-Task Forecaster

A lightweight Node.js CLI tool to forecast LLM API costs and quota usage **before** you run expensive automated coding tasks. By scanning your local directory and tokenizing the contents along with your prompt, `pre-task-forecaster` gives you an instant estimate of the potential impact on your wallet or your subscription limits.

## Features

- **Token Estimation**: Fast and accurate token counting using `tiktoken` (GPT-4o encoding).
- **Directory Scanning**: Automatically discovers all relevant code files (`.js`, `.ts`, `.md`, `.py`, `.json`, etc.) in the target directory while ignoring `node_modules` and `.git`.
- **Subscription Awareness**: Specify your subscription tier (Free, Pro, or Max 20x) and get actionable advice on what percentage of your monthly quota a single prompt might consume.
- **Cost Analytics**: View raw USD estimates along with quota-adjusted percentages.
- **Colorful Terminal Dashboard**: Easy to read warnings and metrics powered by `chalk`.

## Installation

```bash
# Clone or download the repository, then:
npm install
npm link
```

*Note: `npm link` allows you to run `pre-task-forecaster` from anywhere on your system.*

## Usage

Provide your planned prompt as an argument. The tool will scan the current directory by default.

```bash
pre-task-forecaster "Refactor all controllers to use the new caching service"
```

To scan a specific directory, use the `-d` or `--dir` flag:

```bash
pre-task-forecaster "Add unit tests" -d ./src/components
```

## Mock Screenshot

```text
🔍 Scanning directory: /path/to/your/project

 --- 📊 FORECAST DASHBOARD --- 

Tier:          Pro (Budget: $20.00)
Files Scanned: 45
Input Tokens:  24,532
Output Tokens: 1,000 (estimated)

Raw API Cost:  $0.1377
Account Cost:  0.6883% of monthly quota

---------------------------------

✅ Safe to proceed. Minimal quota impact.
```

If your context is too large, the tool will warn you appropriately:
```text
⚠️  WARNING: This prompt will consume a huge portion of your quota! Consider reducing context.
```

## Configuration

The first time you run the tool, it will prompt you for your subscription tier:
- **Free**: Estimated $5 quota
- **Pro**: Estimated $20 quota
- **Max 20x**: Estimated $100 quota

This preference is saved globally to `~/.pre-task-forecaster.json`. You can delete or edit this file to change your tier.

## Development

- **Logic**: Core analysis lives in `src/index.js`.
- **CLI**: Commander setup is in `bin/cli.js`.
- **Tests**: Run `npm test` to verify logic against a mock directory.

---
*Built for the Viral 21 Master Plan.*
