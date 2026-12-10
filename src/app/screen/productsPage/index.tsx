import { Route, Switch, useRouteMatch } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import ChosenProduct from './ChosenProduct';
import Products from './Products';
import '../../../css/products.css';

interface ProductsPageProps { onAdd: (item: CardItem) => void }

export default function ProductsPage({ onAdd }: ProductsPageProps) {
  const products = useRouteMatch();
  return <div className="products-page"><Switch>
    <Route path={`${products.path}/:productId`}><ChosenProduct onAdd={onAdd} /></Route>
    <Route path={products.path}><Products onAdd={onAdd} /></Route>
  </Switch></div>;
}
