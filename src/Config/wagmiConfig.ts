import { defineChain } from 'viem';
import { createConfig, http, injected } from 'wagmi';
// import { anvil } from 'wagmi/chains';

const anvilChain = defineChain({
  id: Number(import.meta.env.VITE_CHAIN_ID),
  name: 'Anvil',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [import.meta.env.VITE_RPC_URL],
      webSocket: [import.meta.env.VITE_RPC_WS],
    },
  },
});

export const config = createConfig({
  chains: [anvilChain],
  connectors: [injected()],
  transports: {
    [anvilChain.id]: http(import.meta.env.VITE_RPC_URL),
  },
});
