import { NavBar } from '@/Component/NavBar';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      <NavBar />
      {children}
    </div>
  );
}
