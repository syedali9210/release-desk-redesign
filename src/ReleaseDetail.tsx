import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { releases } from './releases';
import type { Decision, Release, Status } from './releases';
import { currentStatus, nextPending, recordReview, undoLastReview } from './reviews';
import type { Reviews } from './reviews';
import { Avatar, DateLabel, PriorityTag, StatusIcon, StatusTag } from './ui';

const entryVerb: Record<Decision, string> = {
  Approved: 'approved this release',
  'Changes requested': 'requested changes',
};

const formIntro: Record<Status, string> = {
  'Pending review': '',
  'Changes requested': 'Changes were requested. Approve once they’re addressed, or ask for more.',
  Draft: 'This release is still a draft, so details may change.',
  Approved: 'This release is approved. A new decision replaces that status.',
};

export function ReleaseDetail({ release, reviews, backHref }: { release: Release; reviews: Reviews; backHref: string }) {
  const history = reviews[release.id] ?? [];
  const feedback = [...release.comments, ...history];
  const status = currentStatus(release, reviews);
  const panel = useRef<HTMLElement>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const [panelBelow, setPanelBelow] = useState(false);

  useEffect(() => {
    if (!panel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setPanelBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0);
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  function goToReview() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelHeading.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href={backHref}>Releases</a>
        <span aria-hidden="true">›</span>
        <span>{release.id}</span>
      </nav>

      <header className="page-header">
        <h1 tabIndex={-1}>{release.title}</h1>
        <p>{release.description}</p>
      </header>

      <div className="detail">
        <aside className="sidebar" aria-label="Release details">
          <dl className="facts">
            <div><dt>Status</dt><dd><StatusTag status={status} /></dd></div>
            <div><dt>Priority</dt><dd><PriorityTag priority={release.priority} /></dd></div>
            <div><dt>Owner</dt><dd><Avatar name={release.owner} />{release.owner}</dd></div>
            <div><dt>Category</dt><dd>{release.area}</dd></div>
            <div><dt>Review date</dt><dd><DateLabel date={release.reviewDate} /></dd></div>
          </dl>
          {status === 'Pending review' && panelBelow && (
            <div className="jump-bar">
              <button type="button" className="button primary" onClick={goToReview}>Review this release</button>
            </div>
          )}
        </aside>

        <div className="thread">
          <article className="post">
            <Avatar name={release.owner} />
            <div className="post-box">
              <p className="post-header">
                <strong>{release.owner}</strong> proposed this change <span className="owner-badge">Owner</span>
              </p>
              <div className="post-body">
                <h2>Description</h2>
                <p>{release.context}</p>
                <h2>Mockup</h2>
                <figure>
                  <div className="mockup">
                    <p className="mockup-title">{release.preview.title}</p>
                    <dl>
                      {release.preview.rows.map(([label, value]) => (
                        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                      ))}
                    </dl>
                    <p className="mockup-footer"><span className="mockup-action">{release.preview.action}</span></p>
                  </div>
                  <figcaption>This is a picture of the change. It isn’t interactive.</figcaption>
                </figure>
              </div>
            </div>
          </article>

          <section aria-labelledby="feedback-heading">
            <h2 className="thread-heading" id="feedback-heading">
              Feedback <span className="count">{feedback.length}</span>
            </h2>
            <ol>
              {feedback.map((entry, index) => (
                <li className="post" key={index}>
                  <Avatar name={entry.author} />
                  <div className={entry.text ? 'post-box' : 'post-event'}>
                    <p className="post-header">
                      {entry.decision && <StatusIcon status={entry.decision} />}
                      <strong>{entry.author}</strong> {entry.decision ? entryVerb[entry.decision] : 'commented'}{' '}
                      <DateLabel date={entry.date} />{' '}
                      {entry.author === release.owner && <span className="owner-badge">Owner</span>}
                    </p>
                    {entry.text && <p className="post-body">{entry.text}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="post review" ref={panel} aria-labelledby="review-heading">
            <Avatar name="You" />
            <div className="post-box">
              <h2 className="post-header" id="review-heading" ref={panelHeading} tabIndex={-1}>Your review</h2>
              <DecisionPanel release={release} reviews={reviews} status={status} backHref={backHref} />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function DecisionPanel({ release, reviews, status, backHref }: {
  release: Release;
  reviews: Reviews;
  status: Status;
  backHref: string;
}) {
  const latest = reviews[release.id]?.at(-1);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [justDecided, setJustDecided] = useState(false);
  const [reopened, setReopened] = useState(false);
  const commentInput = useRef<HTMLTextAreaElement>(null);
  const outcome = useRef<HTMLParagraphElement>(null);
  const moveFocus = useRef(false);

  // The form and the outcome replace each other, so focus follows whichever one appears.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (outcome.current ?? commentInput.current)?.focus();
  }, [justDecided, reopened]);

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement)) return;

    const decision = button.value as Decision;
    const text = comment.trim();
    if (decision === 'Changes requested' && !text) {
      setError('Add a comment so the owner knows what to change.');
      commentInput.current?.focus();
      return;
    }

    recordReview(release.id, decision, text);
    setComment('');
    setError('');
    setReopened(false);
    setJustDecided(true);
    moveFocus.current = true;
  }

  function undo() {
    setComment(latest?.text ?? '');
    undoLastReview(release.id);
    setJustDecided(false);
    setReopened(true);
    moveFocus.current = true;
  }

  function reopen() {
    setReopened(true);
    moveFocus.current = true;
  }

  if (justDecided && latest) {
    const next = nextPending(release, releases, reviews);
    return (
      <div className="post-body outcome">
        <div>
          <p className="outcome-message" ref={outcome} tabIndex={-1}>
            <StatusIcon status={status} />
            {status === 'Approved' ? 'You approved this release' : 'You requested changes'}
          </p>
          <p>{next ? <>Next to review: <strong>{next.title}</strong></> : 'Nothing else is waiting for review.'}</p>
        </div>
        <div className="review-buttons">
          <a className="button primary" href={next ? `#/releases/${next.id}` : backHref}>
            {next ? 'Review next release' : 'Back to all releases'}
          </a>
          <button type="button" className="button" onClick={undo}>Undo decision</button>
        </div>
      </div>
    );
  }

  if (status === 'Approved' && !reopened) {
    return (
      <div className="post-body outcome">
        <p>This release is approved. There’s nothing left to review.</p>
        <div className="review-buttons">
          <button type="button" className="button" onClick={reopen}>Change decision</button>
        </div>
      </div>
    );
  }

  return (
    <form className="post-body" onSubmit={submitReview} noValidate>
      {formIntro[status] && <p className="review-intro">{formIntro[status]}</p>}
      <label htmlFor="review-comment">Your comment</label>
      <textarea
        id="review-comment"
        ref={commentInput}
        rows={3}
        maxLength={1000}
        value={comment}
        onChange={(event) => {
          setComment(event.target.value);
          if (event.target.value.trim()) setError('');
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'comment-error comment-hint' : 'comment-hint'}
      />
      {error && <p id="comment-error" role="alert">{error}</p>}
      <div className="review-footer">
        <p id="comment-hint">Optional if you approve. Required if you request changes.</p>
        <div className="review-buttons">
          <button className="button primary" type="submit" value="Approved">Approve</button>
          <button className="button" type="submit" value="Changes requested">Request changes</button>
        </div>
      </div>
    </form>
  );
}
