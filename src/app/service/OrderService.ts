import axios from "axios";
import { serverApi } from "../../lib/config";
import { Order, OrderCreateInput, OrderInquiry, OrderItemInput, OrderUpdateInput } from "../../lib/types/order";
import { OrderType } from "../../lib/enums/orderEnum";
import { CardItem } from "../../lib/types/search";

function logFailure(operation: string, error: unknown): void {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  console.error(`${operation} failed`, status ?? "request error");
}

class OrderService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async createOrder(input: CardItem[], orderType: OrderType, idempotencyKey: string): Promise<Order> {
    try {
      const orderItems: OrderItemInput[] = input.map((cardItem) => ({
        itemQuantity: cardItem.quantity,
        ...(cardItem.variantId ? { variantId: cardItem.variantId } : {}),
        productId: cardItem._id,
      }));
      const payload: OrderCreateInput = { orderType, items: orderItems, idempotencyKey };
      const result = await axios.post<{ order: Order }>(`${this.path}/order/create`, payload, { withCredentials: true });
      return result.data.order;
    } catch (err) {
      logFailure("createOrder", err);
      throw err;
    }
  }

  public async getMyOrders(input: OrderInquiry): Promise<Order[]> {
    try {
      const query = `?page=${input.page}&limit=${input.limit}&orderStatus=${input.orderStatus}`;
      const result = await axios.get<{ ordersList: Order[] }>(`${this.path}/order/getAll${query}`, { withCredentials: true });
      return result.data.ordersList;
    } catch (err) {
      logFailure("getMyOrders", err);
      throw err;
    }
  }

  public async updateOrder(input: OrderUpdateInput): Promise<Order> {
    try {
      const result = await axios.post<{ updatedOrder: Order }>(`${this.path}/order/update`, input, { withCredentials: true });
      return result.data.updatedOrder;
    } catch (err) {
      logFailure("updateOrder", err);
      throw err;
    }
  }
}

export default OrderService;
