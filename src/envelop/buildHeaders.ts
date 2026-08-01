import type { Plugin } from '@envelop/core';
import { v4 as uuid } from 'uuid';
import { getOperationAST, GraphQLError } from 'graphql';
import { ContextType } from '../types';

export const buildHeaders = (): Plugin<ContextType> => {
  return {
    onContextBuilding({ extendContext }) {
      const requestId = uuid();
      extendContext({ requestId: requestId });
    },
    onExecute({ args, context, setResultAndStopExecution }) {
      if (!context.client) {
        setResultAndStopExecution({
          errors: [new GraphQLError('The client header is required')],
        });
        return;
      }

      const operation = getOperationAST(args.document, args.operationName);
      if (context.client.toLowerCase() === 'strata' && operation?.operation === 'mutation') {
        setResultAndStopExecution({
          errors: [new GraphQLError('The strata client is not allowed to perform mutations')],
        });
      }
    },
  };
};
