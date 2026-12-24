import React from 'react';

const LoadingSkeleton = ({ count = 5 }) => {
  return (
    <div className="space-y-4 w-full animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-14 bg-slate-200/60 dark:bg-slate-800/60 rounded-xl w-full"
        />
      ))}
    </div>
  );
};

export default LoadingSkeleton;
