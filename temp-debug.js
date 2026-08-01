require('ts-node/register/transpile-only');
const { createYoga } = require('graphql-yoga');
const { genSchema } = require('./src/schema');
const plugins = require('./src/envelop').default;
const schema = genSchema();
const yoga = createYoga({ schema, plugins, context: ({ request }) => ({ client: request.headers.get('client') ?? '' }) });
(async () => {
  const req = new Request('http://localhost/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', client: 'web' },
    body: JSON.stringify({ query: 'query { address(username: "jack") { street } }' })
  });
  const response = await yoga.fetch(req);
  const text = await response.text();
  console.log(response.status);
  console.log(text);
})();
