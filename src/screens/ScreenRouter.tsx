import { HomeScreen } from './HomeScreen';
import { MoreScreen } from './MoreScreen';
import { PaymentsScreen } from './PaymentsScreen';
import { RoomsScreen } from './RoomsScreen';
import { TenantsScreen } from './TenantsScreen';
import { useAppState } from '../context/AppStateContext';

export function ScreenRouter() {
  const { route } = useAppState();

  switch (route) {
    case 'home':
      return <HomeScreen />;
    case 'rooms':
      return <RoomsScreen />;
    case 'tenants':
      return <TenantsScreen />;
    case 'payments':
      return <PaymentsScreen />;
    case 'more':
      return <MoreScreen />;
    default:
      return <HomeScreen />;
  }
}
