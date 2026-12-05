import { Alert } from 'react-native';
import { CommonActions } from '@react-navigation/native';

const TAB_ROOTS = {
  Home: 'HomeScreen',
  Quize: 'QuizeMain',
  CompetitionTab: 'Competition',
  ProductList: 'ProductList',
  Profile: 'Dashboard',
};

// A tab press always opens that tab's first screen, not the one it was left on
export default function resetTabOnPress({ navigation, route }) {
  return {
    tabPress: (event) => {
      const root = TAB_ROOTS[route.name];
      const tabState = navigation.getState();
      const stack = tabState.routes.find((r) => r.key === route.key)?.state;
      if (!root || !stack?.routes?.length) return;

      const index = stack.index ?? stack.routes.length - 1;
      const focused = tabState.routes[tabState.index].key === route.key;
      const [first] = stack.routes;

      // The first screen is reused when possible, so it keeps its scroll position
      const goToRoot = () => navigation.dispatch({
        ...CommonActions.reset({ index: 0, routes: [first.name === root ? first : { name: root }] }),
        target: stack.key,
      });

      // A screen sets inProgress while leaving it would throw away the user's work, as a running quiz does
      const { inProgress, leaveWarning } = stack.routes[index].params || {};
      if (inProgress) {
        // coming from another tab goes back to that work as it was left
        if (!focused) return;
        // stops the stack's own "press again to go to top" too
        event.preventDefault();
        // with a warning the user may choose to leave; without one the screen must finish first
        if (leaveWarning) {
          Alert.alert('বের হবেন?', leaveWarning, [
            { text: 'থাকুন', style: 'cancel' },
            { text: 'বের হন', style: 'destructive', onPress: goToRoot },
          ]);
        }
        return;
      }

      if (index === 0 && first.name === root) return;

      // Pressing the open tab: stop the stack's own pop-to-top, which would run after this reset
      if (focused) event.preventDefault();
      goToRoot();
    },
  };
}
