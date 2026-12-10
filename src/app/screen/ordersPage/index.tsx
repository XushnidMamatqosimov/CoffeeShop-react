import { useEffect, useState } from 'react';
import { OrderStatus } from '../../../lib/enums/orderEnum';
import { Order } from '../../../lib/types/order';
import OrderService from '../../service/OrderService';
import { useGlobals } from '../../hooks/useGlobal';

const statuses = [
  { value: OrderStatus.PAUSE, label: 'Kutilmoqda' },
  { value: OrderStatus.PROCESS, label: 'Jarayonda' },
  { value: OrderStatus.FINISH, label: 'Yakunlangan' },
];

export default function OrdersPage() {
  const { orderBuilder, authMember } = useGlobals();
  const [status, setStatus] = useState(OrderStatus.PAUSE);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    new OrderService().getMyOrders({ page: 1, limit: 20, orderStatus: status }).then((result) => {
      if (active) setOrders(result);
    }).catch(() => {
      if (active) setError('Buyurtmalarni yuklab bo‘lmadi. Qayta kirib ko‘ring.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [status, orderBuilder, authMember?._id]);

  return (
    <main className="account-page">
      <p className="eyebrow"><span aria-hidden="true" /> MENING HISOBIM</p>
      <h1>Buyurtmalarim</h1>
      <div className="order-tabs" role="group" aria-label="Buyurtma holati">
        {statuses.map((item) => <button key={item.value} type="button" className={status === item.value ? 'is-active' : ''} aria-pressed={status === item.value} onClick={() => setStatus(item.value)}>{item.label}</button>)}
      </div>
      {loading ? <p role="status">Buyurtmalar yuklanmoqda...</p> : error ? <p role="alert">{error}</p> : orders.length === 0 ? <div className="account-card">Bu holatda buyurtmalar mavjud emas.</div> : (
        <div className="order-list">{orders.map((order) => <article className="account-card" key={order._id}><h2>Buyurtma #{order._id.slice(-6)}</h2><p>{order.productData?.map((product) => product.productName).join(', ') || 'Mahsulotlar'}</p><p>Jami: <strong>{new Intl.NumberFormat().format(order.orderTotal)}</strong></p></article>)}</div>
      )}
    </main>
  );
}
