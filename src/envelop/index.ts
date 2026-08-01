import { Plugin, useEngine } from '@envelop/core';
import { parse, validate, specifiedRules, execute, subscribe } from 'graphql';
import { useParserCache } from '@envelop/parser-cache';
import { useValidationCache } from '@envelop/validation-cache';
import { buildHeaders } from './buildHeaders';
import { useLogger } from './useLogger';
import { ContextType } from '../types';

const responseMetadata: Plugin<ContextType> = {
  onExecute({ context }) {
    return {
      onExecuteDone({ result, setResult }) {
        setResult({
          ...result,
          metadata: { requestId: context.requestId },
        } as any);
      },
    };
  },
};

const plugins: Plugin<ContextType>[] = [
  useEngine({ parse, validate, specifiedRules, execute, subscribe }) as Plugin<ContextType>,
  buildHeaders(),
  useLogger(),
  useParserCache() as Plugin<ContextType>,
  useValidationCache() as Plugin<ContextType>,
  responseMetadata,
];

export default plugins;
