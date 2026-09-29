import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

/** Public shell: dark header + page. */
export default function Layout() {
  return (
    <div className="public-layout">
      <Header />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
