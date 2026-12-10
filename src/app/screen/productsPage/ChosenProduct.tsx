import { CardItem } from '../../../lib/types/search';

interface ChosenProductProps { onAdd: (item: CardItem) => void }

// Product details and their API request are implemented in F11.
export default function ChosenProduct(_props: ChosenProductProps) {
  return <main className="account-page"><h1>Mahsulot tafsilotlari</h1><p>Bu sahifa keyingi bosqichda tayyorlanadi.</p></main>;
}
