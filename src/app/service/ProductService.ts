import axios from "axios";
import { serverApi } from "../../lib/config";
import { Product, ProductInquiry } from "../../lib/types/product";

class ProductService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getProducts(input: ProductInquiry): Promise<Product[]> {
    try {
      let url = `${this.path}/product/all?order=${input.order}&page=${input.page}&limit=${input.limit}`;
      if (input.productCollection) url += `&productCollection=${input.productCollection}`;
      if (input.search) url += `&search=${encodeURIComponent(input.search)}`;
      const result = await axios.get<{ products: Product[] }>(url, { withCredentials: true });
      return result.data.products;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404 && err.response.data?.message === "No data is found!") return [];
      console.error("getProducts failed", axios.isAxiosError(err) ? err.response?.status ?? "request error" : "request error");
      throw err;
    }
  }

  public async setLike(productId: string, like: boolean): Promise<{ productId: string; productLikes: number; isLiked: boolean }> {
    const url = `${this.path}/product/${productId}/like`;
    const result = like ? await axios.post<{ result: { productId: string; productLikes: number; isLiked: boolean } }>(url, {}, { withCredentials: true }) : await axios.delete<{ result: { productId: string; productLikes: number; isLiked: boolean } }>(url, { withCredentials: true });
    return result.data.result;
  }

  public async getProduct(productId: string): Promise<Product> {
    try {
      const result = await axios.get<{ result: Product }>(`${this.path}/product/${productId}`, { withCredentials: true });
      return result.data.result;
    } catch (err) {
      console.error("getProduct failed", axios.isAxiosError(err) ? err.response?.status ?? "request error" : "request error");
      throw err;
    }
  }
}

export default ProductService;
