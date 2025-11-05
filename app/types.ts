import type {
  ParamListBase,
  NavigationProp as RNNavigation,
} from '@react-navigation/native';

export interface NavigationProp {
  navigation: RNNavigation<
    ParamListBase,
    string,
    string | undefined,
    any,
    any,
    any
  >;
  route: Readonly<{
    key: string;
    name: string;
    path?: string;
    params?: any;
  }>;
}
export interface ScreenProps extends NavigationProp {
  keyId?: string;
}
