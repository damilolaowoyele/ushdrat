// components/ThemeProvider.tsx
import React, { useEffect, useState } from 'react';
import { ConfigProvider, theme as antdTheme, ThemeConfig } from 'antd';

const THEME_KEY = 'preferred-theme'; // 'light' | 'dark'

type ThemeType = 'light' | 'dark';

export const ThemeContext = React.createContext<{
  theme: ThemeType;
  toggleTheme: () => void;
}>({
  theme: 'light',
  toggleTheme: () => {},
});

const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeType>('light');

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
    } else {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }
  }, []);

   // Add this effect to update the data-theme attribute on body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
  };

  const config: ThemeConfig = {
    algorithm: theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            token: {   // Purple primary color
            borderRadius: 6,
            colorLink: '#096B68',
            colorLinkHover: '#90D1CA',
            colorLinkActive: '#90D1CA',
            fontFamily: 'Geologica Light, sans-serif', // Custom font
            // colorPrimary: '#096B68', // Purple primary color
          },
          components: {
            Button: {
              colorPrimary: '#096B68', // Purple primary color for buttons
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
              // colorBorder: '#096B68', // Border color for buttons
               ...(theme === 'dark' && {  boxShadow: 'none', controlOutlineWidth: 0 }),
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
              itemHoverColor: '#096B68', // Text color on hover
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
              // colorItemBgSelected: '#E6FFFA', // Light purple background for selected item
              itemSelectedColor: '#096B68', // Text color for selected item
              
              // hover item border color
            },
            Tabs: {
              colorPrimary: '#096B68', // Purple primary color for tabs
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
            },
            Switch: {
              colorPrimary: '#096B68', // Purple primary color for switch
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
            },

            FloatButton: {
              colorPrimary: '#096B68', // Purple primary color for float button
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
            },
            Pagination: {
              colorPrimary: '#096B68', // Purple primary color for pagination
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
            },

            Upload: {
              colorPrimary: '#096B68', // Purple primary color for upload button
              colorPrimaryHover: '#90D1CA', // Darker purple on hover 
            },
            Radio: {
              colorPrimary: '#096B68', // Purple primary color for radio button
              colorPrimaryHover: '#90D1CA', // Darker purple on hover
            },
    
          },
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <ConfigProvider theme={config}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;