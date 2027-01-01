import type { ReactNode } from 'react';
import { priorities, releases } from './releases';
import type { Priority, Status } from './releases';

const fullDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const localDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const localTime = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' });

export function formatLongDate(date: string) {
  return longDate.format(new Date(date));
}

function formatDate(date: string) {
  const value = new Date(date);
  // Seed dates are plain days. Decisions made here are moments, shown in the reader's time zone.
  if (!date.includes('T')) return fullDate.format(value);
  const isToday = localDate.format(value) === localDate.format(new Date());
  return isToday ? `Today, ${localTime.format(value)}` : localDate.format(value);
}

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{formatDate(date)}</time>;
}

export function ShortDate({ date }: { date: string }) {
  return <time dateTime={date}>{shortDate.format(new Date(date))}</time>;
}

// Each shape differs, so status never depends on color alone.
const statusShapes: Record<Status, ReactNode> = {
  'Pending review': <><circle cx="7" cy="7" r="6" /><path className="fill" d="M7 3.5a3.5 3.5 0 0 1 0 7z" /></>,
  'Changes requested': <><circle className="fill" cx="7" cy="7" r="6" /><path className="cut" d="M7 3.75v3.5M7 10v.01" /></>,
  Draft: <circle cx="7" cy="7" r="6" strokeDasharray="1.9 1.87" />,
  Approved: <><circle className="fill" cx="7" cy="7" r="6" /><path className="cut" d="m4.5 7.25 1.75 1.75L9.5 5.25" /></>,
};

export function StatusIcon({ status }: { status: Status }) {
  return (
    <svg className="status-icon" data-status={status} viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
      {statusShapes[status]}
    </svg>
  );
}

export function StatusTag({ status }: { status: Status }) {
  return <span className="tag"><StatusIcon status={status} />{status}</span>;
}

export function PriorityTag({ priority }: { priority: Priority }) {
  return <span className="tag"><PriorityIcon priority={priority} />{priority}</span>;
}

export function PriorityIcon({ priority }: { priority: Priority }) {
  const filledBars = priorities.length - priorities.indexOf(priority);
  return (
    <svg className="priority-icon" data-priority={priority} viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
      {[1, 2, 3].map((bar) => (
        <rect key={bar} x={bar * 4 - 3} y={13 - bar * 4} width="3" height={bar * 4} rx="1" opacity={bar > filledBars ? 0.3 : 1} />
      ))}
    </svg>
  );
}

const people = [...new Set(releases.map(({ owner }) => owner))];

/** Initials in a circle. Decorative, so always pair it with the person's name. */
export function Avatar({ name }: { name: string }) {
  const initials = name.split(' ').map((word) => word[0]).join('');
  // People who own nothing, such as "You", get -1 and keep the neutral color.
  return <span className="avatar" data-color={people.indexOf(name)} aria-hidden="true">{initials}</span>;
}
