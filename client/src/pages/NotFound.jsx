import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

const NotFound = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center space-y-4">
      <p className="font-mono text-6xl font-extrabold text-cyan-400">404</p>
      <h1 className="text-2xl font-bold text-white">Sector Not Found</h1>
      <p className="text-sm text-slate-400">The requested telemetry route does not exist.</p>
      <Link to="/">
        <Button>Return to Command Overview</Button>
      </Link>
    </div>
  );
};

export default NotFound;
