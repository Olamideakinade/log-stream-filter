import { Readable } from 'node:stream';
import { LogFilterTransform } from './filter.js';

describe('LogFilterTransform', () => {
  it('filters lines by log level successfully', async () => {
    const input = Readable.from([
      '2023-10-24 INFO starting server',
      '2023-10-24 ERROR database connection failed',
      '2023-10-24 INFO request processed'
    ]);

    const transform = new LogFilterTransform({ level: 'ERROR' });
    const results: string[] = [];

    for await (const chunk of input.pipe(transform)) {
      results.push(chunk.toString().trim());
    }

    expect(results).toHaveLength(1);
    expect(results[0]).toContain('database connection failed');
  });

  it('excludes lines matching exclude regex', async () => {
    const input = Readable.from([
      'GET /healthcheck 200',
      'POST /api/data 500',
      'GET /healthcheck 200'
    ]);

    const transform = new LogFilterTransform({ excludeRegex: '/healthcheck' });
    const results: string[] = [];

    for await (const chunk of input.pipe(transform)) {
      results.push(chunk.toString().trim());
    }

    expect(results).toHaveLength(1);
    expect(results[0]).toContain('/api/data');
  });
});
