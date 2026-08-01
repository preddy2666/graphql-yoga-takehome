import { createAddress, getAddress } from "./address/address";
import { Address, Args, CreateAddressArgs } from "./address/types";
import { getNearEarthObjects } from './nasa';

export const resolvers = {
  Query: {
    address: (parent: any, args: Args, context: any, info: any): Promise<Address> => {
      return getAddress(parent, args, context);
    },
    nearEarthObjects: getNearEarthObjects,
  },
  Mutation: {
    createAddress: (parent: any, args: CreateAddressArgs, context: any): Promise<Address> => {
      return createAddress(parent, args, context);
    },
  },
};
