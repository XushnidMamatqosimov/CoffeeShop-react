import { useTranslation } from 'react-i18next';
import { useRef, useState, useSyncExternalStore } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { Product } from '../../lib/types/product';
import { updateHomeEngagement } from '../screen/homePage/slice';
import { updateProductEngagement } from '../screen/productsPage/slice';
import ProductService from '../service/ProductService';
import { getAuthSessionVersion, invalidateAuthSession } from '../service/MemberService';
import { useGlobals } from './useGlobal';

// A product may appear in several sections at once. Serialize its mutations so
// an older response cannot overwrite a newer Like/Unlike result in Redux.
const pendingLikes = new Set<string>();
const pendingListeners = new Set<() => void>();
const subscribePending = (listener: () => void) => {
  pendingListeners.add(listener);
  return () => { pendingListeners.delete(listener); };
};
const notifyPending = () => pendingListeners.forEach(listener => listener());

export default function useProductLike(product: Product) {
  const { t } = useTranslation();
  const { authMember, authLoading, setAuthMember } = useGlobals();
  const member = useRef(authMember?._id);
  member.current = authMember?._id;
  const isLiked = !!authMember && product.isLiked;
  const dispatch = useDispatch();
  const pendingKey = authMember ? `${getAuthSessionVersion()}:${authMember._id}:${product._id}` : '';
  const pending = useSyncExternalStore(subscribePending, () => !!pendingKey && pendingLikes.has(pendingKey), () => false);
  const [error, setError] = useState('');
  async function toggle() {
    if (authLoading) return;
    if (!authMember) {
      window.dispatchEvent(new Event('coffeeshop:signin'));
      return;
    }
    if (pendingLikes.has(pendingKey)) return;
    const id = authMember._id;
    const sessionVersion = getAuthSessionVersion();
    pendingLikes.add(pendingKey);
    notifyPending();
    setError('');
    try {
      const result = await new ProductService().setLike(product._id, !isLiked);
      if (member.current === id && getAuthSessionVersion() === sessionVersion) {
        dispatch(updateProductEngagement({ ...result, sessionVersion }));
        dispatch(updateHomeEngagement(result));
      }
    } catch (failure) {
      if (member.current === id && getAuthSessionVersion() === sessionVersion) {
        if (axios.isAxiosError(failure) && failure.response?.status === 401) {
          invalidateAuthSession();
          localStorage.removeItem('memberData');
          setAuthMember(null);
          window.dispatchEvent(new Event('coffeeshop:signin'));
        } else {
          setError('errors.like_update');
        }
      }
    } finally {
      pendingLikes.delete(pendingKey);
      notifyPending();
    }
  }
  return { toggle, pending: pending || !!authLoading, error: error ? t(error) : '', isLiked };
}
