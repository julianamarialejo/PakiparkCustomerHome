import { StatusBar } from 'expo-status-bar';

import { PakiParkCustomerHomeScreen } from '@features/customer/screens/PakiParkCustomerHomeScreen';

export default function App() {
  return (
    <>
      <StatusBar style="auto" />
      <PakiParkCustomerHomeScreen />
    </>
  );
}
