import { Transform, TransformCallback } from 'node:stream';

export interface FilterOptions {
  level?: string;
  regex?: string;
  excludeRegex?: string;
  jsonOutput?: boolean;
  highlight?: string;
}

export class LogFilterTransform extends Transform {
  private levelRegex: RegExp | null = null;
  private includeRegex: RegExp | null = null;
  private excludeRegex: RegExp | null = null;
  private highlightRegex: RegExp | null = null;
  private jsonOutput: boolean;

  constructor(options: FilterOptions) {
    super({ readableObjectMode: options.jsonOutput });

    if (options.level) {
      const escapedLevel = options.level.toUpperCase();
      this.levelRegex = new RegExp(`\\b${escapedLevel}\\b`, 'i');
    }

    if (options.regex) {
      this.includeRegex = new RegExp(options.regex, 'i');
    }

    if (options.excludeRegex) {
      this.excludeRegex = new RegExp(options.excludeRegex, 'i');
    }

    if (options.highlight) {
      this.highlightRegex = new RegExp(options.highlight, 'gi');
    }

    this.jsonOutput = !!options.jsonOutput;
  }

  _transform(chunk: Buffer, encoding: BufferEncoding, callback: TransformCallback): void {
    const line = chunk.toString('utf8').trim();
    if (!line) {
      callback();
      return;
    }

    if (this.levelRegex && !this.levelRegex.test(line)) {
      callback();
      return;
    }

    if (this.includeRegex && !this.includeRegex.test(line)) {
      callback();
      return;
    }

    if (this.excludeRegex && this.excludeRegex.test(line)) {
      callback();
      return;
    }

    let processed = line;

    if (this.highlightRegex && !this.jsonOutput) {
      processed = processed.replace(this.highlightRegex, (match) => `\x1b[31;1m${match}\x1b[0m`);
    }

    if (this.jsonOutput) {
      this.push({ timestamp: new Date().toISOString(), raw: line });
    } else {
      this.push(processed + '\n');
    }

    callback();
  }
}
