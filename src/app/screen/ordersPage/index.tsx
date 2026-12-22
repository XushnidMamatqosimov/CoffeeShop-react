import { useTranslation } from 'react-i18next';
import { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import { Dispatch } from '@reduxjs/toolkit';
import { Box, Container, Stack, Tab, Tabs } from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useDispatch } from 'react-redux';
import { Redirect, useLocation } from 'react-router-dom';
import { OrderStatus } from '../../../lib/enums/orderEnum';
import { MemberType } from '../../../lib/enums/memberTypeEnum';
import { Order, OrderInquiry } from '../../../lib/types/order';
import { formatMoney } from '../../../lib/i18n';
import { optionLabel } from '../../../lib/productOptions';
import { serverApi } from '../../../lib/config';
import OrderService from '../../service/OrderService';
import { useGlobals } from '../../hooks/useGlobal';
import { setFinishedOrders, setPausedOrders, setProcessOrders } from './slice';
import PausedOrders from './PausedOrders';
import ProcessOrders from './ProcessOrders';
import FinishedOrders from './FinishedOrders';
import SavedCards from '../../components/payment/SavedCards';
import '../../../css/order.css';

const actionDishpatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});
type RequestState = 'loading' | 'ready' | 'error';
type SessionOrders = { memberId: string | undefined; paused: RequestState; process: RequestState; finished: RequestState };

export default function OrdersPage() {
  const { t } = useTranslation();
  const location = useLocation<{ createdOrder?: Order; initialTab?: string }>();
  const dispatch = useDispatch();
  const actions = useMemo(() => actionDishpatch(dispatch), [dispatch]);
  const { orderBuilder, authMember } = useGlobals();
  const [value, setValue] = useState(location.state?.initialTab === '2' ? '2' : '1');
  const [orderInquiry] = useState<OrderInquiry>({ page: 1, limit: 5, orderStatus: OrderStatus.PAUSE });
  const memberId = authMember?._id;
  const [requests, setRequests] = useState<SessionOrders>({ memberId: undefined, paused: 'loading', process: 'loading', finished: 'loading' });

  useEffect(() => {
    let active = true;
    const clearOrders = () => { actions.setPausedOrders([]); actions.setProcessOrders([]); actions.setFinishedOrders([]); };
    clearOrders();
    setRequests({ memberId, paused: 'loading', process: 'loading', finished: 'loading' });
    if (!memberId) return () => { active = false; clearOrders(); };
    const order = new OrderService();
    order.getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PAUSE })
      .then((data) => { if (active) { actions.setPausedOrders(data); setRequests((state) => ({ ...state, paused: 'ready' })); } })
      .catch(() => { if (active) setRequests((state) => ({ ...state, paused: 'error' })); });
    order.getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PROCESS })
      .then((data) => { if (active) { actions.setProcessOrders(data); setRequests((state) => ({ ...state, process: 'ready' })); } })
      .catch(() => { if (active) setRequests((state) => ({ ...state, process: 'error' })); });
    order.getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.FINISH })
      .then((data) => { if (active) { actions.setFinishedOrders(data); setRequests((state) => ({ ...state, finished: 'ready' })); } })
      .catch(() => { if (active) setRequests((state) => ({ ...state, finished: 'error' })); });
    return () => { active = false; clearOrders(); };
  }, [orderInquiry, orderBuilder, memberId, actions]);

  const handleChange = (_event: SyntheticEvent, newValue: string) => setValue(newValue);
  if (!authMember) return <Redirect to="/" />;
  const requestState = (key: 'paused' | 'process' | 'finished'): RequestState => requests.memberId === memberId ? requests[key] : 'loading';
  const pendingPanel = (key: 'paused' | 'process' | 'finished', tab: string) => <TabPanel value={tab} className="orders-tab-panel">{requestState(key) === 'error' ? <p className="orders-error" role="alert">{t('orders.unable_to_load_orders_please_try_again')}</p> : <p className="orders-loading" role="status">{t('orders.loading_orders')}</p>}</TabPanel>;
  const createdOrder = location.state?.createdOrder;
  const confirmedTotal = createdOrder?.memberId === authMember._id && Number.isFinite(createdOrder.orderTotal) ? createdOrder.orderTotal : undefined;
  const avatar = authMember.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg';

  return <main className="order-page"><Container className="order-container">
    <Stack className="order-left">{confirmedTotal !== undefined && <p className="order-confirmation" role="status">{t('orders.confirmed_total')} {formatMoney(confirmedTotal)}</p>}<p className="order-kicker">{t('orders.my_account')}</p><h1>{t('orders.my_orders')}</h1><TabContext value={value}>
      <Box className="order-nav-frame"><Tabs value={value} onChange={handleChange} variant="fullWidth" aria-label={t('orders.order_statuses')} className="table_list"><Tab label={t('orders.pending')} value="1" /><Tab label={t('orders.processing')} value="2" /><Tab label={t('orders.completed')} value="3" /></Tabs></Box>
      <Stack className="order-main-content">
        {requestState('paused') === 'ready' ? <PausedOrders setValue={setValue} openOrderId={createdOrder?.memberId === authMember._id ? createdOrder._id : undefined} /> : pendingPanel('paused', '1')}
        {requestState('process') === 'ready' ? <ProcessOrders /> : pendingPanel('process', '2')}
        {requestState('finished') === 'ready' ? <FinishedOrders /> : pendingPanel('finished', '3')}
      </Stack>
    </TabContext></Stack>
    <Stack className="order-right"><Box className="order-info-box"><Box className="member-box">
      <Box className="order-user-img"><img src={avatar} alt={t('orders.member_profile')} className="order-user-avatar" /><span className="order-user-icon-box" aria-hidden="true">{authMember.memberType === MemberType.COFFEESHOP ? <StorefrontOutlinedIcon /> : <PersonOutlineIcon />}</span></Box>
      <strong>{authMember.memberNick}</strong><span>{optionLabel(authMember.memberType)}</span>
      </Box><div className="order-address"><LocationOnIcon aria-hidden="true" /><span>{authMember.memberAddress || t('orders.no_address')}</span></div></Box>
      <Box className="order-payment-box"><h2>{t('orders.demo_payment')}</h2><p>{t('orders.this_is_a_simulated_payment_no_real_money_will_be_charg')}</p><SavedCards key={authMember._id} mode="summary" /></Box>
    </Stack>
  </Container></main>;
}
