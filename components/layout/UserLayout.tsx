import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { Home, Wallet, Share2, Menu } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  activePage: 'home' | 'refer' | 'wallet' | 'menu';
  onNavigate: (page: any) => void;
}

export const UserLayout: React.FC<Props> = ({ children, activePage, onNavigate }) => {
  const { settings } = useApp();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'refer', icon: Share2, label: 'Refer' },
    { id: 'wallet', icon: Wallet, label: 'Wallet' },
    { id: 'menu', icon: Menu, label: 'Menu' },
  ];

  return (
    <div className="bg-black min-h-screen text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-md border-b border-zinc-800 h-16 flex items-center px-4 justify-between">
        <div className="font-black text-xl text-emerald-500 tracking-tight">{settings.appName}</div>
      </header>

      {/* Content */}
      <main>
        {children}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-black border-t border-zinc-800 h-16 flex justify-around items-center px-2">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activePage === item.id ? 'text-emerald-500' : 'text-zinc-500 hover:text-zinc-300'}`}
          >
            <item.icon size={22} strokeWidth={activePage === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
