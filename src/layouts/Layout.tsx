import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Users, 
  LayoutDashboard, 
  Menu, 
  X, 
  LogOut, 
  Bell, 
  Search,
  Settings,
  ChevronRight,
  Moon,
  Sun,
  Laptop
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils.ts';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Leads', href: '/leads', icon: Users },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-zinc-950 transition-colors duration-300">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-zinc-200 dark:border-zinc-800 lg:bg-white dark:bg-zinc-900 shadow-sm">
        <div className="flex h-16 shrink-0 items-center border-b border-zinc-200 dark:border-zinc-800 px-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-zinc-900 dark:bg-white flex items-center justify-center">
              <div className="h-4 w-4 bg-white dark:bg-zinc-900 rounded-sm rotate-45" />
            </div>
            <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white uppercase tracking-widest">SmartLeads</span>
          </div>
        </div>
        <nav className="flex flex-1 flex-col px-4 py-6">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={cn(
                        "group flex gap-x-3 rounded-md p-2 text-sm font-medium leading-6 transition-all duration-200",
                        isActive(item.href)
                          ? "bg-zinc-100 text-zinc-900"
                          : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                      )}
                    >
                      <item.icon className={cn("h-5 w-5 shrink-0", isActive(item.href) ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-900")} aria-hidden="true" />
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            <li className="mt-auto">
              <div className="mb-4">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2 px-2">Account</p>
                <div className="flex items-center gap-x-3 rounded-md px-2 py-3 bg-zinc-50 border border-zinc-100">
                  <div className="h-8 w-8 rounded-full bg-zinc-900 flex items-center justify-center text-[10px] font-bold text-white">
                    {user?.name.charAt(0)}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-semibold text-zinc-900 truncate">{user?.name}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={logout}
                className="group -mx-2 flex w-full gap-x-3 rounded-md p-2 text-sm font-medium leading-6 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
              >
                <LogOut className="h-5 w-5 shrink-0 text-zinc-400 group-hover:text-zinc-900" />
                Sign out
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Mobile Topbar */}
      <div className="lg:hidden sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-zinc-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
        <button type="button" className="-m-2.5 p-2.5 text-zinc-700 lg:hidden" onClick={() => setIsMobileMenuOpen(true)}>
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
        <div className="flex-1 text-sm font-bold tracking-tight text-zinc-900">SmartLeads</div>
      </div>

      {/* Main Content Area */}
      <div className="lg:pl-64">
        {/* Desktop Header */}
        <header className="hidden lg:flex sticky top-0 z-30 h-16 shrink-0 items-center gap-x-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md px-4 sm:gap-x-6 sm:px-6 lg:px-8">
          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none absolute inset-y-0 left-0 h-full w-5 text-zinc-400" aria-hidden="true" />
              <input
                id="search-field"
                className="block h-full w-full border-0 py-0 pl-8 pr-0 text-zinc-900 placeholder:text-zinc-400 focus:ring-0 sm:text-sm bg-transparent"
                placeholder="Search leads, status, or company..."
                type="search"
                name="search"
              />
            </div>
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              {/* Theme Toggle */}
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg">
                <button 
                  onClick={() => setTheme('light')}
                  className={cn("p-1.5 rounded-md transition-all", theme === 'light' ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-white" : "text-zinc-400 hover:text-zinc-600")}
                >
                  <Sun size={14} />
                </button>
                <button 
                  onClick={() => setTheme('dark')}
                  className={cn("p-1.5 rounded-md transition-all", theme === 'dark' ? "bg-white dark:bg-zinc-700 shadow-sm text-zinc-900 dark:text-white" : "text-zinc-400 hover:text-zinc-600")}
                >
                  <Moon size={14} />
                </button>
              </div>

              <button type="button" className="-m-2.5 p-2.5 text-zinc-400 hover:text-zinc-500 relative">
                <Bell className="h-5 w-5" aria-hidden="true" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 border-2 border-white" />
              </button>
              <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-zinc-200" aria-hidden="true" />
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-semibold text-zinc-900">{user?.name}</p>
                  <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">{user?.role}</p>
                </div>
                <div className="h-9 w-9 rounded-full bg-zinc-100 flex items-center justify-center border border-zinc-200 overflow-hidden">
                  <div className="h-full w-full flex items-center justify-center text-xs font-bold text-zinc-600">
                    {user?.name.charAt(0)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer Backdrop */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-zinc-900/40 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-full max-w-xs bg-white lg:hidden flex flex-col"
            >
              <div className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-zinc-900 flex items-center justify-center">
                    <div className="h-4 w-4 bg-white rounded-sm rotate-45" />
                  </div>
                  <span className="text-sm font-bold tracking-tight text-zinc-900">SmartLeads</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="-m-2.5 p-2.5 text-zinc-700">
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <nav className="flex flex-1 flex-col px-6 py-6 overflow-y-auto">
                <ul role="list" className="flex flex-1 flex-col gap-y-7">
                  <li>
                    <ul role="list" className="-mx-2 space-y-1">
                      {navigation.map((item) => (
                        <li key={item.name}>
                          <Link
                            to={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                              "group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 transition-all duration-200",
                              isActive(item.href)
                                ? "bg-zinc-100 text-zinc-900"
                                : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                            )}
                          >
                            <item.icon className={cn("h-6 w-6 shrink-0", isActive(item.href) ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-900")} aria-hidden="true" />
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                  <li className="mt-auto pb-4">
                     <button
                      onClick={logout}
                      className="group -mx-2 flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                    >
                      <LogOut className="h-6 w-6 shrink-0 text-zinc-400 group-hover:text-zinc-900" />
                      Sign out
                    </button>
                  </li>
                </ul>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
