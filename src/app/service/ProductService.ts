import axios from "axios";
import { serverApi } from "../../lib/config";
import { Product, ProductInquiry } from "../../lib/types/product";
import { ProductLikeResult } from "../../lib/types/like";
import { getAuthSessionVersion } from "./MemberService";

const pendingDetails = new Map<string, Promise<Product>>();
const pendingLists = new Map<string, Promise<Product[]>>();

function validateEngagement(product: Product): Product {
  if (!product || typeof product._id !== 'string' || !product._id ||
      !Number.isSafeInteger(product.productViews) || product.productViews < 0 ||
      !Number.isSafeInteger(product.productLikes) || product.productLikes < 0 ||
      typeof product.isLiked !== 'boolean') throw new Error('Invalid product engagement response');
  return product;
}

class ProductService {
  private readonly path: string;
  private readonly engagementDataVersion: number;

  constructor(engagementDataVersion = 0) {
    this.path = serverApi;
    this.engagementDataVersion = engagementDataVersion;
  }

  public getProducts(input: ProductInquiry): Promise<Product[]> {
    let url = `${this.path}/product/all?order=${input.order}&page=${input.page}&limit=${input.limit}`;
    if (input.productCollection) url += `&productCollection=${input.productCollection}`;
    if (input.search) url += `&search=${encodeURIComponent(input.search)}`;
    const key = `${getAuthSessionVersion()}:${this.engagementDataVersion}:${url}`;
    const existing = pendingLists.get(key);
    if (existing) return existing;
    const request = axios.get<{ products: Product[] }>(url, { withCredentials: true }).then(result => {
      if (!Array.isArray(result.data.products)) throw new Error('Invalid product list response');
      return result.data.products.map(validateEngagement);
    }).catch(err => {
      if (axios.isAxiosError(err) && err.response?.status === 404 && err.response.data?.message === "No data is found!") return [];
      console.error("getProducts failed", axios.isAxiosError(err) ? err.response?.status ?? "request error" : "request error");
      throw err;
    }).finally(() => { if (pendingLists.get(key) === request) pendingLists.delete(key); });
    pendingLists.set(key, request);
    return request;
  }

  public async setLike(productId: string, like: boolean): Promise<ProductLikeResult> {
    const url = `${this.path}/product/${productId}/like`;
    const result = like
      ? await axios.post<{ result: ProductLikeResult }>(url, undefined, { withCredentials: true })
      : await axios.delete<{ result: ProductLikeResult }>(url, { withCredentials: true });
    const engagement = result.data.result;
    if (!engagement || engagement.productId !== productId || !Number.isSafeInteger(engagement.productLikes) || engagement.productLikes < 0 || typeof engagement.isLiked !== 'boolean' || engagement.isLiked !== like) throw new Error('Invalid engagement response');
    return engagement;
  }

  public getProduct(productId: string): Promise<Product> {
    const key = `${getAuthSessionVersion()}:${this.engagementDataVersion}:${productId}`;
    const existing = pendingDetails.get(key);
    if (existing) return existing;
    const request = axios.get<{ result: Product }>(`${this.path}/product/${productId}`, { withCredentials: true }).then(result => {
      const product = validateEngagement(result.data.result);
      if (product._id.toLowerCase() !== productId.toLowerCase()) throw new Error('Invalid product response');
      return product;
    }).catch(err => {
      console.error("getProduct failed", axios.isAxiosError(err) ? err.response?.status ?? "request error" : "request error");
      throw err;
    }).finally(() => { if (pendingDetails.get(key) === request) pendingDetails.delete(key); });
    pendingDetails.set(key, request);
    return request;
  }
}

export default ProductService;
