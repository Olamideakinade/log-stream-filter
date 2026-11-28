#!/usr/bin/env node

import { Command } from 'commander';
import { createReadStream, existsSync } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createInterface } from 'node:readline';
import { LogFilterTransform } from './filter.js';

const program = new Command();

program
  .name('logfilter')
  .description('Stream filter utility for logs and text output')
  .version('1.0.0')
  .option('-f, --file <path>', 'Path to log file (defaults to stdin)')
  .option('-l, --level <level>', 'Filter by log level (DEBUG, INFO, WARN, ERROR, FATAL)')
  .option('-r, --regex <pattern>', 'Include lines matching regular expression')
  .option('-e, --exclude <pattern>', 'Exclude lines matching regular expression')
  .option('-j, --json', 'Output parsed entries as JSON lines')
  .option('--highlight <pattern>', 'Highlight matching patterns in terminal output');

program.parse(process.argv);

const options = program.opts();

async function run(): Promise<void> {
  try {
    let inputStream = process.stdin;

    if (options.file) {
      if (!existsSync(options.file)) {
        console.error(`Error: File not found: ${options.file}`);
        process.exit(1);
      }
      inputStream = createReadStream(options.file, { encoding: 'utf8' }) as any;
    }

    const rl = createInterface({
      input: inputStream,
      crlfDelay: Infinity
    });

    const filterTransform = new LogFilterTransform({
      level: options.level,
      regex: options.regex,
      excludeRegex: options.exclude,
      jsonOutput: options.json,
      highlight: options.highlight
    });

    const customReadable = new (require('node:stream').Readable)({
      objectMode: false,
      read() {}
    });

    rl.on('line', (line) => {
      customReadable.push(line + '\n');
    });

    rl.on('close', () => {
      customReadable.push(null);
    });

    await pipeline(
      customReadable,
      filterTransform,
      process.stdout
    );

    process.exit(0);
  } catch (err: any) {
    console.error(`Execution error: ${err.message}`);
    process.exit(1);
  }
}

run();
