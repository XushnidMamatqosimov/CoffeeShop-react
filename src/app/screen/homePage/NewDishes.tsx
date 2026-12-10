import { Box, Container, Divider, Stack } from '@mui/material';
import { AspectRatio, Card, CardOverflow, Typography } from '@mui/joy';
import { CssVarsProvider } from '@mui/joy/styles';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import { serverApi } from '../../../lib/config';
import { ProductCollection } from '../../../lib/enums/productEnum';
import { rethrieveNewDishes } from './selector';

const newDishesRetriever = createSelector(rethrieveNewDishes, (newDishes) => ({ newDishes }));

export default function NewDishes() {
  const { newDishes } = useSelector((state: RootState) => newDishesRetriever(state));
  return <section className="new-products-frame" aria-labelledby="fresh-title"><Container><Stack className="main">
    <h2 className="category-title" id="fresh-title">Fresh Menu</h2>
    <Stack className="cards-frame"><CssVarsProvider>
      {newDishes.length ? newDishes.map((product) => {
        const image = product.productImages?.[0];
        const imagePath = image ? `${serverApi}/${image.replace(/^\/+/, '')}` : undefined;
        const sizeVolume = product.productCollection === ProductCollection.DRINKS
          ? (product.productVolume != null ? `${product.productVolume}L` : '')
          : `${product.productSize} size`;
        return <Card key={product._id} variant="outlined" className="card">
          <CardOverflow>{sizeVolume && <div className="product-sale">{sizeVolume}</div>}
            <AspectRatio ratio="1">{imagePath ? <img src={imagePath} alt={product.productName} loading="lazy" /> : <div className="product-image-fallback" aria-label="Mahsulot rasmi mavjud emas"><CoffeeOutlinedIcon /></div>}</AspectRatio>
          </CardOverflow>
          <CardOverflow className="product-detail"><Stack className="info"><Box className="fresh-title-row"><Typography className="title">{product.productName}</Typography><Divider orientation="vertical" flexItem /><Typography className="price">${product.productPrice}</Typography></Box><Typography className="views" startDecorator={<VisibilityIcon aria-hidden="true" />} aria-label={`${product.productViews} views`}>{product.productViews}</Typography></Stack></CardOverflow>
        </Card>;
      }) : <Box className="no-data">New Products not available</Box>}
    </CssVarsProvider></Stack>
  </Stack></Container></section>;
}
