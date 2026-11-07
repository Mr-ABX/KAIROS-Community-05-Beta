import React from 'react';
import { LandingPage } from './components/LandingPage';

export default function App() {
  const handleLaunch = () => {
    // Redirect to the dedicated App domain, or env override
    const appUrl = (import.meta as any).env?.VITE_APP_URL || (window as any).__KAIROS_APP_URL__ || 'https://app-kairos.xbuilds.online';
    window.location.href = appUrl;
  };

  return (
    <LandingPage 
      onUnlock={handleLaunch} 
      onDemo={handleLaunch} 
    />
  );
}
