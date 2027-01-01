import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import '@fontsource-variable/inter';
import { ReleaseDetail } from './ReleaseDetail';
import { ReleaseList } from './ReleaseList';
import { releases } from './releases';
import { resetReviews, useReviews } from './reviews';
import { parseHash, savedListScroll, useHash } from './route';
import './styles.css';

function App() {
  const [hash, replaceHash] = useHash();
  const reviews = useReviews();
  const main = useRef<HTMLElement>(null);
  const previousPage = useRef('');
  const [resetCount, setResetCount] = useState(0);

  const { path, isList, params } = parseHash(hash);
  const release = releases.find(({ id }) => path === `/releases/${id}`);
  const page = isList ? 'list' : release?.id ?? 'missing';

  // Remember the list's search and filter so "All releases" returns to the same view.
  const [backHref, setBackHref] = useState('#/');
  if (isList && backHref !== (hash || '#/')) setBackHref(hash || '#/');

  useEffect(() => {
    document.title = release ? `${release.title} | Release Desk` : 'Release Desk';
    const previous = previousPage.current;
    previousPage.current = page;
    if (!previous || previous === page) return;

    const openedLink = page === 'list'
      ? main.current?.querySelector<HTMLElement>(`a[href="#/releases/${previous}"]`)
      : null;
    window.scrollTo(0, page === 'list' ? savedListScroll() : 0);
    if (openedLink) {
      openedLink.focus({ preventScroll: true });
      openedLink.scrollIntoView({ block: 'nearest' });
    } else {
      main.current?.querySelector('h1')?.focus({ preventScroll: true });
    }
  }, [page, release]);

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#/">Release Desk</a>
        <span>Product workspace</span>
      </header>
      <main ref={main}>
        {isList && (
          <ReleaseList
            reviews={reviews}
            search={params.get('q') ?? ''}
            filter={params.get('status') ?? ''}
            onChange={replaceHash}
          />
        )}
        {release && (
          <ReleaseDetail
            key={`${release.id}-${resetCount}`}
            release={release}
            reviews={reviews}
            backHref={backHref}
          />
        )}
        {page === 'missing' && (
          <div className="panel empty">
            <h1 tabIndex={-1}>Release not found</h1>
            <p>The link may be out of date.</p>
            <a className="button" href="#/">See all releases</a>
          </div>
        )}
      </main>
      <DemoFooter
        hasDecisions={Object.keys(reviews).length > 0}
        onReset={() => {
          resetReviews();
          setResetCount((count) => count + 1);
        }}
      />
    </>
  );
}

function DemoFooter({ hasDecisions, onReset }: { hasDecisions: boolean; onReset: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [wasReset, setWasReset] = useState(false);

  function openDialog() {
    if (!dialog.current) return;
    dialog.current.returnValue = '';
    dialog.current.showModal();
  }

  return (
    <footer className="demo-footer">
      <p role="status">
        {wasReset && !hasDecisions ? 'Demo data was reset.' : 'Your decisions are saved in this browser.'}
      </p>
      <button type="button" className="link-button" onClick={openDialog}>Reset demo data</button>
      <dialog
        ref={dialog}
        aria-labelledby="reset-heading"
        aria-describedby="reset-description"
        onClose={(event) => {
          if (event.currentTarget.returnValue !== 'reset') return;
          onReset();
          setWasReset(true);
        }}
      >
        <form method="dialog">
          <h2 id="reset-heading">Reset demo data?</h2>
          <p id="reset-description">This removes every decision and comment you added. You can’t undo it.</p>
          <div className="dialog-buttons">
            <button className="button" value="cancel">Keep my decisions</button>
            <button className="button danger" value="reset">Reset demo data</button>
          </div>
        </form>
      </dialog>
    </footer>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
