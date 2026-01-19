# Project Setup

- Install dependencies:

  ```bash
  npm install
  ```

- Create a `.env` file and add necessary environment variables.

  ```bash
  VITE_RPC_URL=http://127.0.0.1:8545
  VITE_CHAIN_ID=31337
  VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
  VITE_RPC_WS=ws://127.0.0.1:8545
  VITE_BACKEND_URL=http://localhost:3000
  ```

- Start the development server:
  ```bash
  npm run dev
  ```
