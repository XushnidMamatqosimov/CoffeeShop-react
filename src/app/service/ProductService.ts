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
      const result = await axios.get<{ products: Product[] }>(url);
      return result.data.products;
    } catch (err) {
      console.error("getProducts failed", axios.isAxiosError(err) ? err.response?.status ?? "request error" : "request error");
      throw err;
    }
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
