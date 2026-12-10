import { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import { Dispatch } from '@reduxjs/toolkit';
import { Box, Container, Stack, Tab, Tabs } from '@mui/material';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useDispatch } from 'react-redux';
import { Redirect } from 'react-router-dom';
import { OrderStatus } from '../../../lib/enums/orderEnum';
import { MemberType } from '../../../lib/enums/memberTypeEnum';
import { Order, OrderInquiry } from '../../../lib/types/order';
import { serverApi } from '../../../lib/config';
import OrderService from '../../service/OrderService';
import { useGlobals } from '../../hooks/useGlobal';
import { setFinishedOrders, setPausedOrders, setProcessOrders } from './slice';
import PausedOrders from './PausedOrders';
import ProcessOrders from './ProcessOrders';
import FinishedOrders from './FinishedOrders';
import '../../../css/order.css';

const actionDishpatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});
type RequestState = 'loading' | 'ready' | 'error';
type SessionOrders = { memberId: string | undefined; paused: RequestState; process: RequestState; finished: RequestState };

export default function OrdersPage() {
  const dispatch = useDispatch();
  const actions = useMemo(() => actionDishpatch(dispatch), [dispatch]);
  const { orderBuilder, authMember } = useGlobals();
  const [value, setValue] = useState('1');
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
  const pendingPanel = (key: 'paused' | 'process' | 'finished', tab: string) => <TabPanel value={tab} className="orders-tab-panel">{requestState(key) === 'error' ? <p className="orders-error" role="alert">Buyurtmalarni yuklab bo‘lmadi.</p> : <p className="orders-loading" role="status">Buyurtmalar yuklanmoqda...</p>}</TabPanel>;
  const avatar = authMember.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg';

  return <main className="order-page"><Container className="order-container">
    <Stack className="order-left"><p className="order-kicker">MENING HISOBIM</p><h1>Buyurtmalarim</h1><TabContext value={value}>
      <Box className="order-nav-frame"><Tabs value={value} onChange={handleChange} variant="fullWidth" aria-label="Order statuses" className="table_list"><Tab label="PAUSED ORDERS" value="1" /><Tab label="PROCESS ORDERS" value="2" /><Tab label="FINISHED ORDERS" value="3" /></Tabs></Box>
      <Stack className="order-main-content">
        {requestState('paused') === 'ready' ? <PausedOrders setValue={setValue} /> : pendingPanel('paused', '1')}
        {requestState('process') === 'ready' ? <ProcessOrders setValue={setValue} /> : pendingPanel('process', '2')}
        {requestState('finished') === 'ready' ? <FinishedOrders /> : pendingPanel('finished', '3')}
      </Stack>
    </TabContext></Stack>
    <Stack className="order-right"><Box className="order-info-box"><Box className="member-box">
      <Box className="order-user-img"><img src={avatar} alt="Member profile" className="order-user-avatar" /><span className="order-user-icon-box" aria-hidden="true">{authMember.memberType === MemberType.COFFEESHOP ? <StorefrontOutlinedIcon /> : <PersonOutlineIcon />}</span></Box>
      <strong>{authMember.memberNick}</strong><span>{authMember.memberType}</span>
      </Box><div className="order-address"><LocationOnIcon aria-hidden="true" /><span>{authMember.memberAddress || 'No Address'}</span></div></Box>
      <Box className="order-payment-box"><h2>Demo Payment</h2><p>This is a simulated payment. No real money will be charged.</p><div className="demo-payment-fields"><label>Card number<input value="**** **** **** 0000" readOnly /></label><div><label>Expiration<input value="MM / YY" readOnly /></label><label>CVV<input value="***" readOnly /></label></div><label>Cardholder<input value="Demo Customer" readOnly /></label></div></Box>
    </Stack>
  </Container></main>;
}
