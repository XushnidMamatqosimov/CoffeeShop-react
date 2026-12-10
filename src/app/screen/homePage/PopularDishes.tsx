import { Box, Container, Stack } from '@mui/material';
import Card from '@mui/joy/Card';
import CardCover from '@mui/joy/CardCover';
import CardContent from '@mui/joy/CardContent';
import CardOverflow from '@mui/joy/CardOverflow';
import Typography from '@mui/joy/Typography';
import { CssVarsProvider } from '@mui/joy/styles';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { serverApi } from '../../../lib/config';

export default function PopularDishes() {
  const dishesFromStore = useSelector((state: RootState) => state.homePage.popularDishes);
  const popularDishes = Array.isArray(dishesFromStore) ? dishesFromStore : [];
  return <section className="popular-dishes-frame" id="menu" aria-labelledby="popular-title"><Container><Stack className="popular-section">
    <h2 className="category-title" id="popular-title">Popular Menu</h2>
    <Stack className="cards-frame">
      {popularDishes.length ? popularDishes.map((item) => {
        const image = item.productImages?.[0];
        const imagePath = image ? `${serverApi}/${image.replace(/^\/+/, '')}` : undefined;
        return <CssVarsProvider key={item._id}><Card className="card">
          <CardCover>{imagePath ? <img src={imagePath} alt={item.productName} loading="lazy" /> : <div className="product-image-fallback" aria-label="Mahsulot rasmi mavjud emas"><CoffeeOutlinedIcon /></div>}</CardCover>
          <CardCover className="card-cover" />
          <CardContent className="popular-card-content"><Typography level="title-lg" textColor="#fffdfa">{item.productName}</Typography><Typography className="popular-views" textColor="#fffdfa" startDecorator={<VisibilityIcon aria-hidden="true" />} aria-label={`${item.productViews} views`}>{item.productViews}</Typography></CardContent>
          <CardOverflow className="popular-description"><Typography startDecorator={<DescriptionOutlinedIcon aria-hidden="true" />} textColor="#38271F">{item.productDesc}</Typography></CardOverflow>
        </Card></CssVarsProvider>;
      }) : <Box className="no-data">Popular products are not available</Box>}
    </Stack>
  </Stack></Container></section>;
}
