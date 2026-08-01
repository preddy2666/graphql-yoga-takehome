import { promises as fs } from 'node:fs';
import path from 'node:path';
import { parse } from 'graphql';
import { executeWithClient, executor } from './exectuor';

jest.mock('../.mesh', () => ({
  getMeshSDK: () => ({
    NeoFeed: async () => ({
      neoFeed: {
        element_count: 2,
        near_earth_objects: {
          '2025-01-01': [{
            id: '1',
            name: 'Object One',
            is_potentially_hazardous_asteroid: true,
            estimated_diameter: { kilometers: { estimated_diameter_min: 1.2, estimated_diameter_max: 2.3 } },
            close_approach_data: [{
              close_approach_date: '2025-01-01',
              relative_velocity: { kilometers_per_hour: '123' },
              miss_distance: { kilometers: '456' },
            }],
          }],
          '2025-01-02': [{
            id: '2',
            name: 'Object Two',
            close_approach_data: [],
          }],
        },
      },
    }),
  }),
}));

const addressesPath = path.join(__dirname, '../data/addresses.json');

describe('sprint tickets', () => {
  let originalAddresses: string;

  beforeAll(async () => {
    originalAddresses = await fs.readFile(addressesPath, 'utf8');
  });

  afterAll(async () => {
    await fs.writeFile(addressesPath, originalAddresses, 'utf8');
  });

  test('creates an address without overwriting an existing record', async () => {
    const mutation = parse(`
      mutation {
        createAddress(username: "ticket-user", address: {
          street: "1 New Street", city: "Newtown", zipcode: "11111", state: "NY"
        }) { street city zipcode state }
      }
    `);
    const result = await executeWithClient({ document: mutation });

    expect(result).toEqual(expect.objectContaining({
      data: { createAddress: { street: '1 New Street', city: 'Newtown', zipcode: '11111', state: 'NY' } },
      metadata: { requestId: expect.any(String) },
    }));

    const duplicate = await executeWithClient({ document: mutation });
    expect(duplicate).toEqual(expect.objectContaining({
      errors: expect.arrayContaining([expect.objectContaining({ message: 'Address already exists for username' })]),
    }));
  });

  test('requires client and blocks strata mutations', async () => {
    const query = parse('{ address(username: "jack") { city } }');
    const mutation = parse(`mutation {
      createAddress(username: "strata-user", address: {
        street: "1", city: "Town", zipcode: "2", state: "CA"
      }) { city }
    }`);

    const missingClient = await executor({ document: query });
    expect(missingClient).toEqual(expect.objectContaining({
      errors: expect.arrayContaining([expect.objectContaining({ message: 'The client header is required' })]),
    }));

    const strataMutation = await executeWithClient({ document: mutation }, 'strata');
    expect(strataMutation).toEqual(expect.objectContaining({
      errors: expect.arrayContaining([expect.objectContaining({ message: 'The strata client is not allowed to perform mutations' })]),
    }));
  });

  test('maps and flattens the Mesh NASA response', async () => {
    const query = parse(`query {
      nearEarthObjects(startDate: "2025-01-01", endDate: "2025-01-02") {
        elementCount
        objects {
          id name isPotentiallyHazardousAsteroid estimatedDiameterMinKm estimatedDiameterMaxKm
          closeApproachDate relativeVelocityKph missDistanceKm
        }
      }
    }`);
    const result = await executeWithClient({ document: query });

    expect(result).toEqual(expect.objectContaining({
      data: {
        nearEarthObjects: {
          elementCount: 2,
          objects: [
            {
              id: '1', name: 'Object One', isPotentiallyHazardousAsteroid: true,
              estimatedDiameterMinKm: 1.2, estimatedDiameterMaxKm: 2.3,
              closeApproachDate: '2025-01-01', relativeVelocityKph: '123', missDistanceKm: '456',
            },
            {
              id: '2', name: 'Object Two', isPotentiallyHazardousAsteroid: null,
              estimatedDiameterMinKm: null, estimatedDiameterMaxKm: null,
              closeApproachDate: null, relativeVelocityKph: null, missDistanceKm: null,
            },
          ],
        },
      },
      metadata: { requestId: expect.any(String) },
    }));
  });
});