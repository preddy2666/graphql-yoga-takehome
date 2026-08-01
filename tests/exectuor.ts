import { createYoga } from 'graphql-yoga';
import { buildHTTPExecutor } from '@graphql-tools/executor-http';
import { genSchema } from '../src/schema';
import plugins from '../src/envelop/index';

console.profile = jest.fn();
const schema = genSchema();

const yoga = createYoga({
  schema,
  plugins,
  context: ({ request }) => ({
    client: request.headers.get('client') ?? '',
  }),
});

export const executor = buildHTTPExecutor({
  fetch: yoga.fetch,
});

export const executeWithClient = (options: Parameters<typeof executor>[0], client = 'web') =>
  executor({
    ...options,
    extensions: {
      ...options.extensions,
      headers: { client },
    },
  });
