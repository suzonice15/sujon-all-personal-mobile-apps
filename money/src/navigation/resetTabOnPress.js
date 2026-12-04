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
      // A screen sets inProgress while leaving it would throw away the user's work, as a running quiz does
      if (stack.routes[index].params?.inProgress) {
        // stops the stack's own "press again to go to top" too
        if (tabState.routes[tabState.index].key === route.key) event.preventDefault();
        return;
      }

      const [first] = stack.routes;
      if (index === 0 && first.name === root) return;

      // Pressing the open tab: stop the stack's own pop-to-top, which would run after this reset
      if (tabState.routes[tabState.index].key === route.key) event.preventDefault();

      // The first screen is reused when possible, so it keeps its scroll position
      navigation.dispatch({
        ...CommonActions.reset({ index: 0, routes: [first.name === root ? first : { name: root }] }),
        target: stack.key,
      });
    },
  };
}
