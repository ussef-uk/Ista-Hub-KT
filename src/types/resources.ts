export interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: string;
  size: string | null;
  file_url: string | null;
  user_id: string;
  created_at: string;
}

export interface Rating {
  id: string;
  resource_id: string;
  user_id: string;
  rating: number;
  created_at: string;
  profiles?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export interface Comment {
  id: string;
  resource_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export interface AverageRating {
  average: number;
  count: number;
}
