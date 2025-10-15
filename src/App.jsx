

import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { Battleground, CreateBattle, Battle, Home, JoinBattle } from './page';
import { GlobalContextProvider } from './context';
import './index.css';

const App = () => {
  return (
    <BrowserRouter>
      <GlobalContextProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/battleground" element={<Battleground />} />
          <Route path="/battle/:battleName" element={<Battle />} />
          <Route path="/create-battle" element={<CreateBattle />} />
          <Route path="/join-battle" element={<JoinBattle />} />
        </Routes>
      </GlobalContextProvider>
    </BrowserRouter>
  );
};

export default App;
