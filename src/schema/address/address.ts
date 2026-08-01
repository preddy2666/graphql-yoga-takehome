import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Addresses, Address, Args, CreateAddressArgs } from './types';
import { GraphQLError } from 'graphql';

const addressesPath = path.join(__dirname, '../../../data/addresses.json');

const _getAddress = async (username: string): Promise<Address | null> => {
  const addresses = JSON.parse(await fs.readFile(addressesPath, 'utf8')) as Addresses;
  return addresses[username];
};

export const getAddress = async (_: any, args: Args, context: any): Promise<Address> => {
  context.logger.info('getAddress', { detail: 'Enter resolver' });
  const address = await _getAddress(args.username);
  if (address) {
    context.logger.info('getAddress', { detail: 'Returning address' });
    return address;
  }
  context.logger.error('getAddress', { detail: 'No address found' });
  throw new GraphQLError('No address found in getAddress resolver');
};

export const createAddress = async (_: any, args: CreateAddressArgs, context: any): Promise<Address> => {
  context.logger.info('createAddress', { detail: 'Enter resolver' });
  const addresses = JSON.parse(await fs.readFile(addressesPath, 'utf8')) as Addresses;

  if (addresses[args.username]) {
    throw new GraphQLError('Address already exists for username');
  }

  addresses[args.username] = args.address;
  await fs.writeFile(addressesPath, `${JSON.stringify(addresses, null, 2)}\n`, 'utf8');
  context.logger.info('createAddress', { detail: 'Address created' });
  return args.address;
};
