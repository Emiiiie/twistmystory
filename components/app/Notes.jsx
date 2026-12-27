/* eslint-disable */
// @ts-nocheck
// Notes: short private words between the two authors, outside the story.
// `n` comes from notesVals() in logic.js. Styles: end of app/app.css.
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const NOTE_MAX = 300;

const Cross = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
const Chevron = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// The sticky-note button at the top right of the story, with the number of unread notes.
export function NotesButton({ n }) {
  return (
    <>
      <button type="button" className="tms-note-btn" data-tms-notes="" aria-label={n.label} title={n.label} onClick={(e) => n.open(e.currentTarget.getBoundingClientRect().top)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.500V14l-6 6H5.500A1.5 1.5 0 0 1 4 18.500Z" />
          <path d="M20 14h-4.500a1.5 1.5 0 0 0-1.500 1.500V20M8 9h8M8 12.500h4" />
        </svg>
        {n.unread ? <span className="tms-note-badge">{n.unread}</span> : null}
      </button>
      {n.tip ? (
        <div className="tms-note-tip" role="status">
          {n.tipText}
          <button type="button" onClick={n.tipClose}>{n.L.gotIt}</button>
        </div>
      ) : null}
    </>
  );
}

// The text area of a note: grows with the text, and says when the limit gets close.
function NoteField({ n, minHeight, value = n.draft, onChange = n.setDraft }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (el) el.setSelectionRange(el.value.length, el.value.length); }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.max(minHeight, el.scrollHeight) + "px";
  }, [value, minHeight]);
  return (
    <textarea ref={ref} autoFocus value={value} maxLength={NOTE_MAX} aria-label={n.L.field(n.name)} placeholder={n.L.placeholder} onChange={(e) => onChange(e.target.value)} />
  );
}
const charsLeft = (n, text = n.draft) => {
  const left = NOTE_MAX - text.length;
  return left > 50 ? "" : left > 0 ? n.L.left(left) : n.L.full;
};

// In the "Commit your turn?" dialog: a link that opens a sticky note, sent together with the turn.
export function CommitNote({ n }) {
  return (
    <>
      {n.inCommit ? (
        <div className="tms-slip tms-slip-commit">
          <NoteField n={n} minHeight={82} />
          <span className="tms-note-left">{charsLeft(n)}</span>
        </div>
      ) : null}
      <button type="button" className="btn btn-ghost" style={{ alignSelf: "flex-end" }} onClick={n.toggleCommit}>
        {n.inCommit ? n.L.remove : n.L.slip(n.name)}
      </button>
    </>
  );
}

// Changing or deleting one's own note, as long as the other author hasn't read it.
function NoteEdit({ n, note, done }) {
  const [text, setText] = useState(note.text);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (job) => { setBusy(true); const close = await job; setBusy(false); if (close) done(); };
  return (
    <div className="tms-slip tms-slip-new">
      <NoteField n={n} minHeight={130} value={text} onChange={setText} />
      <span className="tms-note-left">{charsLeft(n, text)}</span>
      {asking ? (
        <div className="tms-note-foot">
          <span className="tms-note-ask">{n.L.deleteAsk}</span>
          <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setAsking(false)}>{n.L.keep}</button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run(n.remove(note.id))}>{n.L.delete}</button>
        </div>
      ) : (
        <div className="tms-note-foot">
          <button type="button" className="tms-note-link" disabled={busy} onClick={() => setAsking(true)}>{n.L.delete}</button>
          <button type="button" className="btn btn-secondary" disabled={busy} onClick={done}>{n.L.cancel}</button>
          <button type="button" className="btn btn-primary" disabled={busy || !text.trim()} onClick={() => (text.trim() === note.text ? done() : run(n.edit(note.id, text)))}>{n.L.save}</button>
        </div>
      )}
    </div>
  );
}

// The notes, one at a time: swipe sideways (or use the arrows) to see the others.
export function NotesOverlay({ n }) {
  const count = n.list.length;
  // Notes that were unread when they were shown keep their "New" tag until the overlay is closed.
  const [fresh, setFresh] = useState(() => new Set(n.list.filter((x) => x.unread).map((x) => x.id)));
  const [index, setIndex] = useState(() => { const i = n.list.findIndex((x) => x.unread); return i < 0 ? Math.max(0, count - 1) : i; });
  const [writing, setWriting] = useState(!count && n.canWrite); // true: a new note; or the note being changed
  const [sent, setSent] = useState(false);
  const roll = useRef(null), lift = useRef(null), slips = useRef(null), shown = useRef(index), settle = useRef(0), anim = useRef(null), sentT = useRef(0);
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const go = (i, instant) => {
    const box = slips.current, el = box && box.children[i];
    if (!el) return;
    if (instant) { shown.current = i; if (roll.current) roll.current.scrollTop = 0; }
    setIndex(i);
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: instant || calm() ? "instant" : "smooth" });
  };

  // Another note arrives on screen: everything goes back to the top. The scroll is reset at once and a
  // transform animation hides the jump (smooth on phones, unlike animating the scroll itself).
  const rise = () => {
    const box = roll.current, el = lift.current;
    if (!box || !el) return;
    const y = box.scrollTop - new DOMMatrix(getComputedStyle(el).transform).m42;
    if (anim.current) anim.current.cancel();
    box.scrollTop = 0;
    if (y > 0 && !calm()) anim.current = el.animate([{ transform: `translateY(${-y}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.45,.05,.25,1)" });
  };
  const onScroll = () => {
    const box = slips.current, a = box && box.children[0], b = box && box.children[1];
    if (!a) return;
    const step = b ? b.offsetLeft - a.offsetLeft : 1;
    const i = Math.max(0, Math.min(count - 1, Math.round(box.scrollLeft / step)));
    if (i !== shown.current) { shown.current = i; rise(); }
    clearTimeout(settle.current);
    settle.current = setTimeout(() => setIndex(i), 90);
  };

  useLayoutEffect(() => { if (!writing) go(Math.min(index, count - 1), true); }, [writing]);
  // A note was deleted: show the one that took its place, or close when none is left.
  useEffect(() => { if (count && index > count - 1) setIndex(count - 1); else if (!count && !writing) n.close(); }, [count, writing]);
  // The note on screen has been seen.
  const current = writing ? null : n.list[index];
  useEffect(() => {
    if (!current || !current.unread) return;
    if (!fresh.has(current.id)) setFresh(new Set([...fresh, current.id]));
    n.seen(current.id);
  }, [current && current.id, current && current.unread]);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); n.close(); return; }
      if (writing || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      const i = index + (e.key === "ArrowLeft" ? -1 : 1);
      if (n.list[i]) { e.preventDefault(); go(i); }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  // The story behind doesn't scroll while the notes are open.
  useEffect(() => {
    const html = document.documentElement, before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = before; clearTimeout(settle.current); clearTimeout(sentT.current); };
  }, []);

  // After sending, show the new note (it is the last one).
  const wantLast = useRef(false);
  useLayoutEffect(() => { if (wantLast.current && !writing) { wantLast.current = false; go(count - 1, true); } }, [count, writing]);
  const send = () => {
    if (!n.draft.trim()) return;
    n.send();
    wantLast.current = true;
    setWriting(false);
    setSent(true);
    clearTimeout(sentT.current);
    sentT.current = setTimeout(() => setSent(false), 2600);
  };
  const cancel = () => { n.setDraft(""); if (count) setWriting(false); else n.close(); };
  const outside = (e) => { if ([roll.current, lift.current, slips.current].includes(e.target)) n.close(); };

  return (
    <div className="tms-notes" role="dialog" aria-modal="true" aria-label={n.label} style={{ "--top": n.top + "px" }}>
      <div className="tms-notes-roll" ref={roll} onClick={outside}>
        {writing && writing !== true ? (
          <NoteEdit n={n} note={writing} done={() => setWriting(false)} />
        ) : writing ? (
          <div className="tms-slip tms-slip-new">
            <NoteField n={n} minHeight={130} />
            <div className="tms-note-foot">
              <span className="tms-note-left">{charsLeft(n)}</span>
              <button type="button" className="btn btn-secondary" onClick={cancel}>{n.L.cancel}</button>
              <button type="button" className="btn btn-primary" disabled={!n.draft.trim()} onClick={send}>{n.L.send}</button>
            </div>
          </div>
        ) : (
          <div className="tms-notes-lift" ref={lift}>
            <div className="tms-notes-slips" ref={slips} onScroll={onScroll}>
              {n.list.map((x, i) => (
                <article key={x.id} className="tms-slip" style={{ "--paper": x.paper, "--ink": x.ink, transform: `rotate(${[-0.8, 0.7, -0.4][i % 3]}deg)` }}>
                  <p>{x.text}</p>
                  <footer>
                    {x.unread || fresh.has(x.id) ? <mark>{n.L.fresh}</mark> : null}
                    {x.editable ? <button type="button" className="tms-note-link" onClick={() => setWriting(x)}>{n.L.edit}</button> : null}
                    {x.sign}
                  </footer>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
      {!writing && n.canWrite ? <button type="button" className="tms-notes-write" onClick={() => setWriting(true)}>{n.L.add(n.name)}</button> : null}
      <button type="button" className="tms-note-btn tms-notes-close" aria-label={n.L.close} onClick={n.close}><Cross /></button>
      {!writing && count ? (
        <div className="tms-notes-nav">
          <button type="button" aria-label={n.L.prev} disabled={index <= 0} onClick={() => go(index - 1)}><Chevron d="M15 5l-7 7 7 7" /></button>
          <span aria-live="polite">{n.L.pos(Math.min(index, count - 1) + 1, count)}</span>
          <button type="button" aria-label={n.L.next} disabled={index >= count - 1} onClick={() => go(index + 1)}><Chevron d="M9 5l7 7-7 7" /></button>
        </div>
      ) : null}
      {sent ? <div className="tms-notes-sent" role="status">{n.L.sent(n.name)}</div> : null}
    </div>
  );
}
