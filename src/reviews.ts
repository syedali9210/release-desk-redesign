import { useSyncExternalStore } from 'react';
import { priorities } from './releases';
import type { Comment, Decision, Release } from './releases';

const storageKey = 'release-desk-reviews-v1';

interface Review extends Comment {
  decision: Decision;
}

export type Reviews = Record<string, Review[]>;

function readReviews(): Reviews {
  try {
    const value = window.localStorage.getItem(storageKey);
    const parsed = value ? JSON.parse(value) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

let reviews = readReviews();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    reviews = readReviews();
    notify();
  }
});

export function useReviews() {
  return useSyncExternalStore(subscribe, () => reviews);
}

function saveReviews(next: Reviews) {
  reviews = next;
  try {
    if (Object.keys(next).length > 0) {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // Keep the session usable when the browser blocks storage.
  }
  notify();
}

export function recordReview(releaseId: string, decision: Decision, text: string) {
  const earlier = reviews[releaseId] ?? [];
  const review = { author: 'You', date: new Date().toISOString(), text, decision };
  saveReviews({ ...reviews, [releaseId]: [...earlier, review] });
}

export function undoLastReview(releaseId: string) {
  const { [releaseId]: history = [], ...others } = reviews;
  const earlier = history.slice(0, -1);
  saveReviews(earlier.length > 0 ? { ...others, [releaseId]: earlier } : others);
}

export function resetReviews() {
  saveReviews({});
}

export function currentStatus(release: Release, reviews: Reviews) {
  return reviews[release.id]?.at(-1)?.decision ?? release.status;
}

/** Highest priority first, then the earliest review date. */
export function sortByPriority(items: Release[]) {
  return [...items].sort((a, b) =>
    priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
    || a.reviewDate.localeCompare(b.reviewDate));
}

/** The release nearest the top of the list that still needs a decision, other than this one. */
export function nextPending(release: Release, all: Release[], reviews: Reviews) {
  return sortByPriority(all)
    .find((item) => item.id !== release.id && currentStatus(item, reviews) === 'Pending review');
}
