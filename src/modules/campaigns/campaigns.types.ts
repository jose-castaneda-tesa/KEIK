import { Product } from "../catalog/catalog.types";

export type CampaignType = "promotion" | "season";

export type CampaignPublicationStatus = 0 | 1;

export interface Campaign {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  campaignType: CampaignType;
  startsAt: Date | null;
  endsAt: Date | null;
  isPublished: CampaignPublicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignProduct {
  campaignId: number;
  productId: number;
  sortOrder: number;
}

export interface CampaignProductItem extends Product {
  sortOrder: number;
}

export interface CampaignWithProducts extends Campaign {
  products: CampaignProductItem[];
}

export interface CreateCampaignInput {
  name: string;
  slug: string;
  description?: string | null;
  campaignType: CampaignType;
  startsAt?: string | null;
  endsAt?: string | null;
  isPublished?: CampaignPublicationStatus;
}

export interface UpdateCampaignInput {
  name?: string;
  slug?: string;
  description?: string | null;
  campaignType?: CampaignType;
  startsAt?: string | null;
  endsAt?: string | null;
  isPublished?: CampaignPublicationStatus;
}

export interface SetCampaignPublicationInput {
  isPublished: CampaignPublicationStatus;
}

export interface SetCampaignProductsInput {
  products: Array<{
    productId: number;
    sortOrder: number;
  }>;
}
