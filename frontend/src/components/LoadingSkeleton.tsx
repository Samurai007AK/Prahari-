'use client';

import { MapPin } from 'lucide-react';

interface LoadingSkeletonProps {
  variant: 'card' | 'chart' | 'text' | 'map';
}

export default function LoadingSkeleton({ variant }: LoadingSkeletonProps) {
  const shimmer = 'bg-gray-700/50 animate-shimmer rounded';

  if (variant === 'card') {
    return <div className={`${shimmer} w-full h-[200px] rounded-xl`} />;
  }

  if (variant === 'chart') {
    return (
      <div className={`${shimmer} w-full h-[300px] rounded-xl p-4`}>
        <div className="flex items-end gap-2 h-full">
          {[65, 40, 85, 50, 70, 35, 90, 55].map((h, i) => (
            <div
              key={i}
              className="flex-1 bg-gray-600/60 rounded-t"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className="space-y-3">
        <div className={`${shimmer} h-4 w-full rounded`} />
        <div className={`${shimmer} h-4 w-5/6 rounded`} />
        <div className={`${shimmer} h-4 w-4/6 rounded`} />
        <div className={`${shimmer} h-4 w-2/3 rounded`} />
      </div>
    );
  }

  // map variant
  return (
    <div className={`${shimmer} w-full h-[300px] rounded-xl flex items-center justify-center`}>
      <MapPin className="w-10 h-10 text-gray-600 animate-pulse" />
    </div>
  );
}
