import React from 'react';
import './lib/i18n';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from './app/store';
import ContextProvider from './app/context/ContextProvider';
import './css/app.css';
import { CssBaseline } from '@mui/material';
import { ThemeProvider, THEME_ID as MATERIAL_THEME_ID } from '@mui/material/styles';
import { CssVarsProvider } from '@mui/joy/styles';
import theme from './app/MaterailTheme';
import App from './app/App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ContextProvider>
        <ThemeProvider theme={{ [MATERIAL_THEME_ID]: theme }}>
          <CssVarsProvider>
            <CssBaseline />
            <BrowserRouter><App /></BrowserRouter>
          </CssVarsProvider>
        </ThemeProvider>
      </ContextProvider>
    </Provider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
