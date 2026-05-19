import React from 'react';
import { cn } from '../../lib/utils.ts';

interface SkeletonProps {
  className?: string;
  count?: number;
}

export default function Skeleton({ className, count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i}
          className={cn('animate-pulse bg-zinc-100 rounded-md', className)}
        />
      ))}
    </>
  );
}
