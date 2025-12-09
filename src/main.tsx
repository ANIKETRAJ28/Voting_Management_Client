// import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// import { Web3Provider } from './Context/Web3Context.tsx';
import ThemeProvider from '@/Provider/ThemeProvider.tsx';
import WagmiProvider from '@/Provider/WagmiProvider.tsx';

import App from './App.tsx';
import AuthProvider from './Provider/AuthProvider.tsx';

import './index.css';

createRoot(document.getElementById('root')!).render(
  // <StrictMode>
  <BrowserRouter>
    <ThemeProvider>
      <WagmiProvider>
        <AuthProvider>
          {/* <Web3Provider> */}
          <App />
          {/* </Web3Provider> */}
        </AuthProvider>
      </WagmiProvider>
    </ThemeProvider>
  </BrowserRouter>,
  // </StrictMode>,
);
