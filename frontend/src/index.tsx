import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { Provider } from 'react-redux';
import { store } from './store/store';
// import { ConfigProvider, theme } from 'antd';
import { I18nextProvider } from "react-i18next";
import i18n from "./translation";
import ThemeProvider from './components/ThemeProvider';
import { AppInfoProvider } from './context/AppInfoContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
    <Provider store={store}>
       <I18nextProvider i18n={i18n}>
     {/* <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {   // Purple primary color
            borderRadius: 6,
            fontFamily: 'Geologica Light, sans-serif', // Custom font
            // colorPrimary: '#096B68', // Purple primary color
          },
          components: {
            Button: {
              colorPrimary: '#096B68', // Purple primary color for buttons
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
              // colorPrimaryHover: '#141a5b', // Darker purple on hover
              // colorBorder: '#096B68', // Border color for buttons
            },
            Input: {
              
              hoverBorderColor: '#90D1CA', // Border color on hover
              // change the color when focused
              activeBorderColor: '#90D1CA', // Border color when focused
            },
            Select: {
              activeBorderColor: '#90D1CA', // Border color when focused
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
              
            },
            Menu: {        
              colorItemTextHover: '#096B68', // Text color on hover
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
              // hover item border color
            },
            Tabs: {
              colorPrimary: '#096B68', // Purple primary color for tabs
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
            },
    
          },
        }}
      >
        <App />
      </ConfigProvider> */}
      <ThemeProvider>
        <AppInfoProvider>
        <App />
        </AppInfoProvider>
      </ThemeProvider>
      </I18nextProvider>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>

);

