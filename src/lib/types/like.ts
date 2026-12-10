import { LikeGroup } from "../enums/likeEnum";

// These contracts are provisional until the backend likes feature is implemented.
export interface Like {
  _id: string;
  memberId: string;
  likeRefId: string;
  likeGroup: LikeGroup;
  createdAt: Date;
  updatedAt: Date;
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
