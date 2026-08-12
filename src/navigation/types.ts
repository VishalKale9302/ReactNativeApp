import { PicsumImage } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  FavoritesTab: undefined;
  ProfileTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  ImageDetails: { image: PicsumImage };
};

export type FavoritesStackParamList = {
  Favorites: undefined;
  ImageDetails: { image: PicsumImage };
};

export type ProfileStackParamList = {
  Profile: undefined;
};
