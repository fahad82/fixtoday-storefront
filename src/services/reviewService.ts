// services/reviewService.ts: customer reviews (shown after staff approve them) and the shop's Google rating.
import { api } from './api';

export interface Review {
  id: string;
  kind: 'product' | 'repair';
  product_id: string | null;
  product_name: string | null;
  product_slug: string | null;
  repair_type: string | null;
  repair_label: string | null;
  device_label: string | null;
  author_name: string;
  rating: number;
  title: string | null;
  body: string;
  reply: string | null;
  replied_at: string | null;
  created_at: string;
}

export interface ReviewSummary {
  count: number;
  average: number | null;
  stars: Record<'1' | '2' | '3' | '4' | '5', number>;
}

export interface GoogleRating {
  url: string | null;
  rating: number | null;
  count: number | null;
}

export interface ReviewList {
  reviews: Review[];
  summary: ReviewSummary;
  google: GoogleRating | null;
}

export interface ReviewQuery {
  product_id?: string;
  kind?: 'product' | 'repair';
  repair_type?: string;
  limit?: number;
  offset?: number;
}

interface ReviewText {
  author_name: string;
  rating: number;
  title?: string;
  body: string;
}

export interface ProductReviewInput extends ReviewText {
  product_id: string;
  order_number: string;
  email: string;
}

export interface RepairReviewInput extends ReviewText {
  repair_number: string;
  tracking_code: string;
}

export const reviewService = {
  async list(query: ReviewQuery): Promise<ReviewList> {
    const { reviews, summary, google } = await api.get<ReviewList>('/api/public/reviews', query);
    return { reviews, summary, google };
  },
  async writeProductReview(body: ProductReviewInput): Promise<string> {
    return (await api.post<{ message: string }>('/api/public/reviews/product', body)).message;
  },
  async writeRepairReview(body: RepairReviewInput): Promise<string> {
    return (await api.post<{ message: string }>('/api/public/reviews/repair', body)).message;
  },
};
