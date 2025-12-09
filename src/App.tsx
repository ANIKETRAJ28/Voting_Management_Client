import { Route, Routes } from 'react-router-dom';

import { Layout } from '@/Layout/Layout';
import { Dashboard } from '@/Page/Dashboard';
import { Home } from '@/Page/Home';

import { ProtectedLayout } from './Layout/ProtectedLayout';
import { ElectionPage } from './Page/Election';

import './App.css';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          }
        />
        <Route
          path="/election/:election_id"
          element={
            <ProtectedLayout>
              <ElectionPage />
            </ProtectedLayout>
          }
        />
      </Routes>
    </Layout>
  );
}

export default App;
