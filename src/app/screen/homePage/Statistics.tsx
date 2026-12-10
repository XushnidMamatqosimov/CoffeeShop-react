import { Box, Container, Stack } from '@mui/material';
import Divider from '../../components/divider';

const highlights = [
  ['Coffee', 'Carefully brewed'],
  ['Fresh', 'Thoughtfully prepared'],
  ['Menu', 'Discover your favorites'],
  ['Moments', 'Made to enjoy'],
];

export default function Statistics() {
  return <section className="static-frame" aria-label="CoffeeShop highlights"><Container><Stack className="info">
    {highlights.map(([title, description], index) => <div className="static-item" key={title}>
      {index > 0 && <Divider height="64" width="1" bg="#C9B8A8" />}
      <Stack className="static-box"><Box className="static-num">{title}</Box><Box className="static-text">{description}</Box></Stack>
    </div>)}
  </Stack></Container></section>;
}
