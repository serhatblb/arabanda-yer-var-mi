export type Ride = {
  id: string;
  day: string;
  owner_id: string;
  owner_name: string;
  owner_initials: string;
  owner_role: string | null;
  color: string;
  leaves_at: string;
  direction: string;
  gate: string | null;
  open_seats: number[];
  created_at: string;
  updated_at: string;
};

export type Reservation = {
  id: string;
  ride_id: string;
  day: string;
  seat: number;
  passenger_id: string;
  passenger_name: string;
  passenger_initials: string;
  passenger_color: string;
  created_at: string;
};

export type Profile = {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
};

export type SeatState =
  | { kind: "closed" }
  | { kind: "open" }
  | { kind: "me" }
  | { kind: "taken"; name: string; initials: string; color: string };
