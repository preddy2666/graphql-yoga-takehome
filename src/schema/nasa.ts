import { getMeshSDK } from '../../.mesh';

type NasaFeed = {
  element_count?: number | null;
  near_earth_objects?: Record<string, RawNasaObject[]> | null;
};

type RawNasaObject = {
  id?: string;
  name?: string;
  is_potentially_hazardous_asteroid?: boolean;
  estimated_diameter?: {
    kilometers?: {
      estimated_diameter_min?: number;
      estimated_diameter_max?: number;
    };
  };
  close_approach_data?: Array<{
    close_approach_date?: string;
    relative_velocity?: { kilometers_per_hour?: string };
    miss_distance?: { kilometers?: string };
  }>;
};

export type NearEarthObject = {
  id?: string;
  name?: string;
  isPotentiallyHazardousAsteroid?: boolean;
  estimatedDiameterMinKm?: number;
  estimatedDiameterMaxKm?: number;
  closeApproachDate?: string;
  relativeVelocityKph?: string;
  missDistanceKm?: string;
};

const mapObject = (object: RawNasaObject): NearEarthObject => {
  const approach = object.close_approach_data?.[0];
  return {
    id: object.id,
    name: object.name,
    isPotentiallyHazardousAsteroid: object.is_potentially_hazardous_asteroid,
    estimatedDiameterMinKm: object.estimated_diameter?.kilometers?.estimated_diameter_min,
    estimatedDiameterMaxKm: object.estimated_diameter?.kilometers?.estimated_diameter_max,
    closeApproachDate: approach?.close_approach_date,
    relativeVelocityKph: approach?.relative_velocity?.kilometers_per_hour,
    missDistanceKm: approach?.miss_distance?.kilometers,
  };
};

export const getNearEarthObjects = async (_: unknown, args: { startDate: string; endDate: string }) => {
  const sdk = getMeshSDK();
  const result = await sdk.NeoFeed(args);
  const feed = result.neoFeed as NasaFeed | null | undefined;
  const rawObjects = Object.values(feed?.near_earth_objects ?? {}).flat();

  return {
    elementCount: feed?.element_count,
    objects: rawObjects.map(mapObject),
  };
};