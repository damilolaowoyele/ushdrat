import { UserModel } from '../domain/UserModel';


export const persistToken = (token: string): void => {
  localStorage.setItem('xaccessToken', token);
};

export const readToken = (): string => {
  return localStorage.getItem('xaccessToken') || 'bearerToken';
};

export const persistUser = (user: UserModel): void => {
  localStorage.setItem('xuser', JSON.stringify(user));
};

export const readUser = (): UserModel | null => {
  const userStr = localStorage.getItem('xuser');

  return userStr ? JSON.parse(userStr) : {
    id: 0,
    firstName: '',
    lastName: '',
    imgUrl: '',
    username: '',
    email: '',
    emails: {
      name: '',
      verified: false
    },
    phone: {
      number: '',
      verified: false
    },
    sex: 'male',
    birthday: '',
    lang: 'en',
    country: '',
    city: '',
    address1: '',
    zipcode: 0
    , website: '',
    socials: {
      twitter: '',
      facebook: '',
      linkedin: ''}
      } as UserModel;
};

export const deleteToken = (): void => localStorage.removeItem('xaccessToken');
export const deleteUser = (): void => localStorage.removeItem('xuser');
