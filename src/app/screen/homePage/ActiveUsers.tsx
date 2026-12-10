import { Box, Container, Stack } from '@mui/material';
import { AspectRatio, Card, CardOverflow, Typography } from '@mui/joy';
import { CssVarsProvider } from '@mui/joy/styles';
import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';
import { rethrieveTopUsers } from './selector';
import { serverApi } from '../../../lib/config';

const topUsersRetriever = createSelector(rethrieveTopUsers, (topUsers) => ({ topUsers }));

export default function ActiveUsers() {
  const { topUsers } = useSelector(topUsersRetriever);
  return <section className="active-users-frame" aria-labelledby="active-users-title"><Container><Stack className="main">
    <h2 className="category-title" id="active-users-title">Active Users</h2>
    <Stack className="cards-frame"><CssVarsProvider>
      {topUsers.length ? topUsers.map((member) => {
        const memberImage = member.memberImage ? `${serverApi}/${member.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg';
        return <Card key={member._id} variant="outlined" className="card"><CardOverflow><AspectRatio ratio="1"><img src={memberImage} alt={member.memberNick} loading="lazy" /></AspectRatio></CardOverflow><Typography className="member-nickname">{member.memberNick}</Typography></Card>;
      }) : <Box className="no-data">No Active Users!</Box>}
    </CssVarsProvider></Stack>
  </Stack></Container></section>;
}
