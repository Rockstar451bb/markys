export type Setting = {
  key: string;
  value: string;
  label: string;
  group_name: string;
  field_type: string;
  editable: boolean;
  sort_order: number;
};

export type Stat = {
  id: number;
  label: string;
  value: string;
  detail: string | null;
  sort_order: number;
};

export type Service = {
  id: number;
  name: string;
  tagline: string;
  description: string;
  price_from: number | null;
  unit: string | null;
  icon: string;
  highlight: boolean;
  sort_order: number;
};

export type Area = {
  id: number;
  borough: string;
  neighborhood: string;
  note: string | null;
  avg_move_cost: number | null;
  sort_order: number;
};

export type Band = {
  id: number;
  distance_tier: string;
  truck_size: string;
  price_low: number;
  price_high: number;
  movers: number;
  hours: number;
  notes: string | null;
};

export type Extra = {
  id: number;
  name: string;
  description: string;
  price_type: string;
  price: number;
  sort_order: number;
};

export type Testimonial = {
  id: number;
  author: string;
  location: string;
  rating: number;
  quote: string;
  moves_count: number | null;
  sort_order: number;
};

export type Faq = {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
};

export type SiteData = {
  settings: Setting[];
  stats: Stat[];
  services: Service[];
  areas: Area[];
  bands: Band[];
  extras: Extra[];
  testimonials: Testimonial[];
  faqs: Faq[];
};

export type Lead = {
  id: number;
  kind: string;
  name: string;
  email: string | null;
  phone: string | null;
  telegram: string | null;
  whatsapp: string | null;
  from_area: string | null;
  to_area: string | null;
  move_size: string | null;
  truck_size: string | null;
  move_date: string | null;
  details: string | null;
  extras: string[] | null;
  estimate_low: number | null;
  estimate_high: number | null;
  status: string;
  notes: string | null;
  created_at: string;
};

export type EstimateResult = {
  tier: string;
  truck: string;
  movers: number;
  hours: number;
  rooms: number;
  flights: number;
  elevator: boolean;
  low: number;
  high: number;
  breakdown: { label: string; amount: number; note: string }[];
  market: { low: number; high: number };
  savings: number;
  notes: string;
};

export type MoveSize = { label: string; rooms: number };
