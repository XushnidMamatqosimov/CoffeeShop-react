import { Product } from '../../../lib/types/product';
import type { RootState } from '../../store';

/** Preserve only backend-confirmed changes that completed after this request began. */
export function mergeConfirmedEngagement(product: Product, state: RootState, startedAt: number, sessionVersion: number): Product {
  const confirmed = state.productsPage.confirmedEngagement?.[product._id];
  if (!confirmed) return product;
  const newerLike = confirmed.like && confirmed.like.revision > startedAt && confirmed.like.sessionVersion === sessionVersion;
  const newerView = confirmed.view && confirmed.view.revision > startedAt;
  if (!newerLike && !newerView) return product;
  return {
    ...product,
    ...(newerLike ? { productLikes: confirmed.like!.productLikes, isLiked: confirmed.like!.isLiked } : {}),
    ...(newerView ? { productViews: confirmed.view!.productViews } : {}),
  };
}
