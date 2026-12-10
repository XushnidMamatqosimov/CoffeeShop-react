import { Route, Switch, useRouteMatch } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';

interface ProductsPageProps { onAdd: (item: CardItem) => void }

export default function ProductsPage({ onAdd }: ProductsPageProps) {
  const { path } = useRouteMatch();
  void onAdd;
  return <Switch><Route path={`${path}/:productId`}><main className="account-page"><h1>Mahsulot tafsilotlari</h1><p>Bu sahifa keyingi bosqichda tayyorlanadi.</p></main></Route><Route path={path}><main className="account-page"><h1>Mahsulotlar</h1><p>Mahsulotlar sahifasi keyingi bosqichda tayyorlanadi.</p></main></Route></Switch>;
}
