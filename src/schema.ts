import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { resolvers } from './schema/resolvers';

const collectGraphqlTypeDefs = (dir: string): string[] => {
  const entries = readdirSync(dir, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const entryPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return collectGraphqlTypeDefs(entryPath);
    }

    if (entry.isFile() && entry.name.endsWith('.graphql')) {
      return [readFileSync(entryPath, 'utf8')];
    }

    return [];
  });
};

export const genSchema = () => {
  const schemaDir = path.resolve(__dirname, '../src/schema');
  const modulesTypedefs = collectGraphqlTypeDefs(schemaDir);

  return makeExecutableSchema({
    typeDefs: modulesTypedefs,
    resolvers,
  });
};
