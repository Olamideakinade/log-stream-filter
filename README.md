# Log Stream Filter CLI

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Olamideakinade/log-stream-filter)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

![Project Snapshot](preview.svg)

A lightweight command-line utility designed to filter, parse, and highlight massive log files or live standard input streams with minimal memory overhead.

## Key Capabilities

- **Stream Processing**: Reads from `stdin` or file paths line-by-line using Node.js Transform streams to handle gigabyte-scale logs without memory exhaustion.
- **Regex Matching & Extraction**: Filter lines matching regular expressions, or extract named capture groups directly into structured JSON or plain text formats.
- **Level Filtering**: Built-in shortcut flags for standard log severity levels (`DEBUG`, `INFO`, `WARN`, `ERROR`, `FATAL`).
- **ANSI Highlighting**: Colorizes matching tokens and log levels directly in the terminal for rapid scanning.

## Terminal Demonstration

```bash
$ cat app.log | logfilter --level ERROR --highlight db_timeout

[2023-10-24 14:02:11] [ERROR] [database] connection pool exhausted: db_timeout after 5000ms
[2023-10-24 14:05:30] [ERROR] [auth] token verification failed: db_timeout on session lookup
```

## Quickstart

1. Install dependencies and build:
   ```bash
   npm install
   npm run build
   ```

2. Link the CLI globally or run via npx:
   ```bash
   npm link
   logfilter --help
   ```

3. Example usage piping file input:
   ```bash
   logfilter -f /var/log/nginx/access.log --regex "HTTP\/1\.[01]" 500
   ```

## Architecture & Design

The utility is built around three core abstractions:
1. **Reader Source**: Abstracts `fs.createReadStream` or `process.stdin` into a unified `Readable` stream.
2. **Transform Engine**: Applies level matching, regex patterns, and optional negation logic per chunk.
3. **Formatter Sink**: Outputs matching lines as raw text, colorized terminal output, or newline-delimited JSON objects.

## License

MIT
