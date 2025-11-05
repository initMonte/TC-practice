// FIXME: Change name instead of Props
interface RecentDestination {
  id: number;
  name: string;
  code: string;
  image: string;
}

interface AircraftProps {
  id: number;
  name: string;
  model: string;
  typed: string;
  capacity: number;
  manufacturer: string;
  image: string;
}

interface AirportProps {
  id: number;
  name: string;
  code: string;
  city: string;
  country: string;
  image: string;
}

export type { RecentDestination, AircraftProps, AirportProps };
