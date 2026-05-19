import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { leadService } from '../../services/api.ts';
import { Clock, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';
import Skeleton from './Skeleton.tsx';

interface LeadTimelineProps {
  leadId: string;
}

export default function LeadTimeline({ leadId }: LeadTimelineProps) {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activities', leadId],
    queryFn: () => leadService.getLeadActivities(leadId),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" count={3} />
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="mx-auto text-zinc-300 mb-2" size={24} />
        <p className="text-xs text-zinc-400 font-medium">No activity recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {activities.map((activity, idx) => (
          <li key={activity._id}>
            <div className="relative pb-8">
              {idx !== activities.length - 1 ? (
                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-zinc-100" aria-hidden="true" />
              ) : null}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center ring-8 ring-white">
                    <UserIcon size={14} className="text-zinc-400" />
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <p className="text-xs text-zinc-500">
                      <span className="font-bold text-zinc-900">{activity.userName}</span>{' '}
                      {activity.action.toLowerCase()} record
                    </p>
                    {activity.details && (
                      <p className="mt-1 text-xs text-zinc-400 italic">"{activity.details}"</p>
                    )}
                  </div>
                  <div className="whitespace-nowrap text-right text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    {format(new Date(activity.createdAt), 'MMM d, HH:mm')}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
