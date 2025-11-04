import { LinkingOptions } from '@react-navigation/native';

import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  independent?: boolean;
  linking?: LinkingOptions<Props>;
  /**
   * @param onReady: Function which is called after the navigation container and all its children finish mounting for the first time
   */
  onReady?: (() => void) | undefined;
}
declare function createNavigator(): (props: Props) => React.JSX.Element;
declare function Container({
  children,
  independent,
  linking,
  onReady,
}: Props): React.JSX.Element;

export { Container, createNavigator };
