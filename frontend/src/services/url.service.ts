const baseURL =
  process.env.NODE_ENV === 'development'
    ? ''
    : process.env.REACT_APP_BASE_URL;

export const getBaseUrl = (): string => {
  return baseURL || 'http://localhost:5080';
}

