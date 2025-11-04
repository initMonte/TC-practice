import type { Theme } from '@react-navigation/native';

interface HeaderOptions {
  options?: {
    title?: string;
    headerShown?: boolean;
  };
}
interface RootNavigatorProps {
  theme?: Theme;
  children: React.ReactNode;
}
export type { HeaderOptions, RootNavigatorProps };
