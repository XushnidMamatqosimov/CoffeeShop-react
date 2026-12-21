import { LikeGroup } from "../enums/likeEnum";

export interface Like {
  _id: string;
  memberId: string;
  likeRefId: string;
  likeGroup: LikeGroup;
  createdAt: string;
  updatedAt: string;
}

export interface LikeInput {
  likeRefId: string;
  likeGroup: LikeGroup;
}

export interface ProductLikeResult {
  productId: string;
  productLikes: number;
  isLiked: boolean;
}
