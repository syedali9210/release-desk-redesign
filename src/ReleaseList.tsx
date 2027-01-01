import { releases, statuses } from './releases';
import type { Release } from './releases';
import { currentStatus, sortByPriority } from './reviews';
import type { Reviews } from './reviews';
import { listHash } from './route';
import { Avatar, PriorityTag, ShortDate, StatusIcon, formatLongDate } from './ui';

interface Props {
  reviews: Reviews;
  search: string;
  filter: string;
  onChange: (hash: string) => void;
}

function matches(release: Release, search: string) {
  const text = [release.title, release.id, release.owner, release.area, release.description].join(' ').toLowerCase();
  return text.includes(search.trim().toLowerCase());
}

function summarize(pending: Release[]) {
  const [earliest] = pending.map(({ reviewDate }) => reviewDate).sort();
  if (!earliest) return 'Nothing is waiting for review.';
  const waiting = pending.length === 1 ? '1 release is' : `${pending.length} releases are`;
  return `${waiting} waiting for review. The earliest review date is ${formatLongDate(earliest)}.`;
}

export function ReleaseList({ reviews, search, filter, onChange }: Props) {
  const found = sortByPriority(releases).filter((release) => matches(release, search));
  const groups = statuses.map((status) => ({
    status,
    items: found.filter((release) => currentStatus(release, reviews) === status),
  }));
  const visibleGroups = groups.filter(({ status, items }) => items.length > 0 && (!filter || status === filter));
  const visibleCount = visibleGroups.reduce((total, { items }) => total + items.length, 0);
  const pending = releases.filter((release) => currentStatus(release, reviews) === 'Pending review');
  const isFiltered = search.trim() !== '' || filter !== '';

  return (
    <>
      <header className="page-header">
        <h1 tabIndex={-1}>Releases</h1>
        <p>{summarize(pending)}</p>
      </header>

      <div className="toolbar">
        <div className="search">
          <label htmlFor="release-search">Search releases</label>
          <input
            id="release-search"
            type="search"
            placeholder="Title, owner, category or ID"
            autoComplete="off"
            value={search}
            onChange={(event) => onChange(listHash(event.target.value, filter))}
          />
        </div>
        <div className="filters" role="group" aria-label="Filter by status">
          <button type="button" aria-pressed={!filter} onClick={() => onChange(listHash(search, ''))}>
            All <span className="count">{found.length}</span>
          </button>
          {groups.map(({ status, items }) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              onClick={() => onChange(listHash(search, status))}
            >
              {status} <span className="count">{items.length}</span>
            </button>
          ))}
        </div>
      </div>

      {/* The filters and group headings already show these counts, so this only announces them. */}
      <p className="visually-hidden" role="status">
        {isFiltered ? `Showing ${visibleCount} of ${releases.length} releases` : `${releases.length} releases`}
      </p>

      <div className="panel">
        {visibleGroups.map(({ status, items }, index) => (
          <section key={status} aria-labelledby={`group-${index}`}>
            <h2 className="group-heading" data-status={status} id={`group-${index}`}>
              <StatusIcon status={status} />
              {status} <span className="count">{items.length}</span>
            </h2>
            <ul>
              {items.map((release) => (
                <li key={release.id}>
                  <a className="row" href={`#/releases/${release.id}`}>
                    <span className="row-category">{release.area}</span>{' '}
                    <strong className="row-title">{release.title}</strong>{' '}
                    <span className="row-priority">
                      <PriorityTag priority={release.priority} /><span className="visually-hidden"> priority</span>
                    </span>{' '}
                    <span className="row-owner">
                      <Avatar name={release.owner} />
                      <span className="tooltip"><span className="visually-hidden">Owner </span>{release.owner}</span>
                    </span>{' '}
                    <span className="row-date">
                      <span className="visually-hidden">Review date </span>
                      <ShortDate date={release.reviewDate} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {visibleCount === 0 && (
          <div className="empty">
            <h2>No matching releases</h2>
            <p>
              Nothing {filter && <>in <strong>{filter}</strong> </>}
              {search.trim() ? <>matches “{search.trim()}”.</> : 'right now.'}
            </p>
            <button type="button" className="button" onClick={() => onChange('#/')}>Show all releases</button>
          </div>
        )}
      </div>
    </>
  );
}
