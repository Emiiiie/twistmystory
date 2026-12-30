/* eslint-disable */
// @ts-nocheck
// Markup of the app, converted from the Claude Design mockup (design-handoff/maquette).
// `v` holds everything the markup shows: it comes from renderVals() in logic.js.
import { Fragment, useEffect, useState } from "react";
import { sx } from "./sx";
import { H } from "./H";
import { CommitNote, NotesButton, NotesOverlay } from "./Notes";
import { Notebook, NotebookButton, NotebookSetting } from "./Notebook";

const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M216 32H88a8 8 0 0 0-8 8v40H40a8 8 0 0 0-8 8v128a8 8 0 0 0 8 8h128a8 8 0 0 0 8-8v-40h40a8 8 0 0 0 8-8V40a8 8 0 0 0-8-8Zm-56 176H48V96h112Zm48-48h-32V88a8 8 0 0 0-8-8H96V48h112Z" />
  </svg>
);

// Invitation link: ways to send it (share menu on a phone; Gmail, other e-mail or WhatsApp on a computer),
// the link itself to copy, and what happens next.
const tile = (href, icon, label) => (
  <H tag="a" href={href} target="_blank" rel="noopener noreferrer" style={sx("flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;text-decoration:none;color:var(--color-text);font-size:13px")}>
    <span style={sx("width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb, var(--color-accent) 10%, #fffdf8);border:1px solid color-mix(in srgb, var(--color-accent) 35%, transparent);color:var(--color-accent);transition:background .12s ease")}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
    </span>
    {label}
  </H>
);
const QrIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M1.75 1.75h4.5v4.5h-4.5zM9.75 1.75h4.5v4.5h-4.5zM1.75 9.75h4.5v4.5h-4.5z" />
    <path d="M9 9.75h2.5M13 9.75h2M9.75 12v3M12.25 12v3M14.25 12v3" />
  </svg>
);
// QR code of a link, shown on demand in place of the buttons (so the bubble doesn't grow). Drawn here in the browser: the link is not sent to any outside service.
function LinkQr({ url, L, close, note, size }) {
  const [qr, setQr] = useState(null);
  useEffect(() => {
    let on = true;
    import("qrcode-generator").then((m) => {
      if (!on) return;
      const q = m.default(0, "M");
      q.addData(url);
      q.make();
      const n = q.getModuleCount();
      let d = "";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
      setQr({ d, size: n + 8 });
    }).catch(() => {});
    return () => { on = false; };
  }, [url]);
  return (
    <div data-tms-qropen="" style={sx("display:flex;flex-direction:column;align-items:center;gap:8px")}>
      {qr ? (
        <>
          <svg data-tms-qr="" role="img" aria-label={note} width={size} height={size} viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" style={sx(`display:block;width:min(${size}px, 100%, 34dvh);height:auto;background:#fff;border:1px solid var(--color-divider);border-radius:12px`)}>
            <path d={qr.d} fill="#141311" />
          </svg>
          <span style={sx("font-size:13px;color:var(--color-neutral-400)")}>{note}</span>
        </>
      ) : null}
      <H tag="button" type="button" onClick={close} style={sx("font:inherit;font-size:14px;min-height:36px;padding:0 16px;display:inline-flex;align-items:center;gap:8px;border-radius:999px;border:1px solid var(--color-accent-600);background:transparent;color:var(--color-accent-300);cursor:pointer;transition:background .15s ease, border-color .15s ease")} sHover={sx("background:var(--color-accent-900);border-color:var(--color-accent-500)")}>
        <QrIcon />
        {L.qrHide}
      </H>
    </div>
  );
}

// Send a link: the phone's share menu, or Gmail / other e-mail / WhatsApp on a computer; then "Copy link" and "QR code".
// Used for invitations and for sharing a story.
function SendLink({ d, L }) {
  const [qrOpen, setQrOpen] = useState(false);
  return (
    <div style={sx("display:flex;flex-direction:column;gap:12px;width:100%;max-width:440px;margin:0 auto")}>
      {qrOpen ? (
        <LinkQr url={"https://" + d.link} L={L} close={() => setQrOpen(false)} note={d.mobile ? d.qrNote : L.qrScan} size={d.mobile ? 248 : 176} />
      ) : (
        <>
          {d.mobile ? (
            <H tag="button" type="button" onClick={d.share} style={sx("font:inherit;font-size:16px;width:100%;min-height:50px;display:inline-flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:999px;background:var(--color-accent);color:#fff;cursor:pointer")}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12l16-8-6 16-2.5-6.5z" />
              </svg>
              {d.cta}
            </H>
          ) : (
            <div style={sx("display:flex;gap:6px")}>
              {tile(d.gmailHref, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>, L.invGmail)}
              {tile(d.mailHref, <><circle cx="12" cy="12" r="3.5" /><path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.3 6.7" /></>, L.invOtherMail)}
              {tile(d.waHref, <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5z" />, L.invWhatsApp)}
            </div>
          )}
          <div style={sx("display:flex;gap:8px")}>
            <H tag="button" type="button" onClick={d.copy} style={sx("flex:1 1 0;min-width:0;font:inherit;font-size:14px;min-height:44px;padding:0 8px;display:inline-flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap;border-radius:999px;border:1px solid var(--color-accent-600);background:transparent;color:var(--color-accent-300);cursor:pointer;transition:background .15s ease")} sHover={sx("background:var(--color-accent-900)")}>
              <CopyIcon />
              {d.copyLabel}
            </H>
            <H tag="button" type="button" onClick={() => setQrOpen(true)} aria-label={L.qrShow} style={sx("flex:1 1 0;min-width:0;font:inherit;font-size:14px;min-height:44px;padding:0 8px;display:inline-flex;align-items:center;justify-content:center;gap:7px;white-space:nowrap;border-radius:999px;border:1px solid var(--color-accent-600);background:transparent;color:var(--color-accent-300);cursor:pointer;transition:background .15s ease")} sHover={sx("background:var(--color-accent-900)")}>
              <QrIcon />
              {L.qrShort}
            </H>
          </div>
        </>
      )}
      {d.note ? <p style={sx("margin:2px 0 0;font-size:13px;line-height:1.4;color:var(--color-neutral-300);text-align:center")}>{d.note}</p> : null}
    </div>
  );
}

export default function render(v) {
  return (
    <div style={sx("min-height:100vh;padding-bottom:96px;color:var(--color-text);font-family:var(--font-body);font-size:15px;line-height:1.55;background:radial-gradient(1200px 720px at 82% -160px, color-mix(in srgb, var(--color-accent-900) 75%, transparent), transparent 60%), radial-gradient(1100px 800px at -10% 100%, color-mix(in srgb, var(--color-neutral-700) 40%, transparent), transparent 55%), var(--color-bg)")}>
      {v.notWelcome ? (
        <>
          <div data-tms-bar="" style={sx("position:sticky;top:0;z-index:30;background:color-mix(in srgb, var(--color-surface) 84%, transparent);border-bottom:1px solid var(--color-divider);backdrop-filter:saturate(1.08) blur(10px)")}>
            {" "}
            {v.isStory ? (
              <>
                {" "}
                <button type="button" data-tms-fback="" aria-label={v.backLabel} onClick={v.goBack} style={sx(`display:none;position:absolute;left:12px;top:calc(100% + 10px);z-index:29;width:44px;height:44px;border-radius:50%;border:1px solid rgba(28,30,42,.14);background:#fffdf8;opacity:${v.fbackOp};pointer-events:${v.fbackPe};transition:opacity .2s ease;box-shadow:0 2px 10px rgba(28,30,42,.12);color:#5c5750;align-items:center;justify-content:center;padding:0;cursor:pointer`)}>
                  <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                    <path d="M224 128a8 8 0 0 1-8 8H59.31l58.35 58.34a8 8 0 0 1-11.32 11.32l-72-72a8 8 0 0 1 0-11.32l72-72a8 8 0 0 1 11.32 11.32L59.31 120H216a8 8 0 0 1 8 8Z" />
                  </svg>
                </button>
                {" "}
              </>
            ) : null}
            {v.isStory && v.notesOn ? <NotesButton n={v.notes} /> : null}
            {v.isStory && v.bookOn ? <NotebookButton n={v.book} /> : null}
            {" "}
            <nav className="nav" style={sx("max-width:1200px;margin:0 auto;padding:14px clamp(16px,4vw,48px);border:0;background:none;box-shadow:none")}>
              {" "}
              <span className="nav-brand" role="link" tabIndex="0" onClick={v.goHome} style={sx("cursor:pointer;display:inline-flex;align-items:center;font-family:'IM Fell English',Georgia,serif;font-size:clamp(22px,7.2vw,28px);white-space:nowrap;flex:none;line-height:1.08;color:#2b241c")}>
                Twist My{" "}
                <span style={sx("font-style:italic")}>
                  &nbsp;Story
                </span>
              </span>
              {" "}
              {v.isPartnerView ? (
                <>
                  <span className="tag tag-outline">
                    {v.L.partnerView}
                  </span>
                </>
              ) : null}
              {" "}
              {v.hasAccount ? (
              <button data-tms-navlink="" type="button" className="btn btn-ghost" onClick={v.goHome} style={sx("margin-left:auto;font-size:14px;padding:6px 10px")}>
                {v.L.myStories}
              </button>
              ) : null}
              {" "}
              <button type="button" className="btn btn-ghost" onClick={v.toggleLang} aria-label="Switch language" title={v.L.switchLang} style={sx("font-size:13px;letter-spacing:.08em;padding:6px 10px;font-feature-settings:'tnum' 1")}>
                {v.langLabel}
              </button>
              {" "}
              {v.hasAccount ? (
              <div ref={v.accountRef} style={sx("position:relative;display:inline-flex;min-width:0")}>
                {" "}
                <H tag="button" type="button" onClick={v.toggleAccount} aria-haspopup="true" aria-expanded={v.accountOpen} aria-label={v.L.accountMenu} style={sx("min-width:0;max-width:100%;display:inline-flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border:1.5px solid var(--color-divider);border-radius:999px;background:transparent;font:inherit;font-size:14px;color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease")} sHover={sx("border-color:var(--color-accent-500)")}>
                  {" "}
                  <span style={sx("width:28px;height:28px;flex:none;box-sizing:border-box;border-radius:50%;background:oklch(0.9 0.07 80);color:oklch(0.38 0.09 70);font-family:'IM Fell English',serif;font-size:16px;display:inline-flex;align-items:center;justify-content:center")}>
                    {v.navInitial}
                  </span>
                  {" "}
                  <span data-tms-navname="" style={sx("font-family:'EB Garamond','Iowan Old Style',Georgia,serif;font-size:17px;line-height:1.3;min-width:0;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                    {v.navName}
                  </span>
                  {" "}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                    <path d="M6 9.5l6 6 6-6" />
                  </svg>
                  {" "}
                </H>
                {" "}
                {v.accountOpen ? (
                  <>
                    <div role="menu" aria-label={v.L.accountMenu} style={sx("position:absolute;top:calc(100% + 10px);right:0;z-index:20;width:264px;box-sizing:border-box;padding:8px;display:flex;flex-direction:column;gap:2px;background:#fffdf8;border:1px solid rgba(28,30,42,.12);border-radius:16px;box-shadow:0 14px 36px rgba(43,36,28,.14), 0 2px 6px rgba(43,36,28,.06);animation:tms-rise .16s ease-out both")}>
                      <div style={sx("display:flex;align-items:center;gap:12px;padding:12px 12px 14px;margin-bottom:4px;border-bottom:1px solid rgba(28,30,42,.1)")}>
                        {" "}
                        <span style={sx("width:40px;height:40px;flex:none;box-sizing:border-box;border-radius:50%;background:oklch(0.9 0.07 80);color:oklch(0.38 0.09 70);font-family:'IM Fell English',serif;font-size:21px;display:inline-flex;align-items:center;justify-content:center")}>
                          {v.navInitial}
                        </span>
                        {" "}
                        <span style={sx("display:flex;flex-direction:column;gap:1px;min-width:0")}>
                          {" "}
                          <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:19px;line-height:1.15;color:#2b241c")}>
                            {v.navName}
                          </span>
                          {" "}
                          <span style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:13px;color:#5c5750;overflow:hidden;text-overflow:ellipsis;white-space:nowrap")}>
                            {v.acctEmail}
                          </span>
                          {" "}
                        </span>
                        {" "}
                      </div>
                      {" "}
                      <H tag="button" type="button" role="menuitem" onClick={v.goAccount} style={sx("display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:10px;background:none;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-size:16px;color:#141311;cursor:pointer;transition:background .15s ease")} sHover={sx("background:#efedf8")}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none;color:#796cbf")}>
                          <circle cx="12" cy="8.5" r="3.5" />
                          <path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5" />
                        </svg>
                        {v.L.menuAccount}
                      </H>
                      {" "}
                      <div style={sx("height:0;border-top:1px solid rgba(28,30,42,.1);margin:4px 10px")} />
                      {" "}
                      <H tag="button" type="button" role="menuitem" onClick={v.signOut} style={sx("display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:10px;background:none;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-size:16px;color:#9a3b2f;cursor:pointer;transition:background .15s ease")} sHover={sx("background:rgba(154,59,47,.07)")}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                          <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
                          <path d="M10 16l-4-4 4-4" />
                          <path d="M6 12h10" />
                        </svg>
                        {v.L.menuSignOut}
                      </H>
                      {" "}
                    </div>
                  </>
                ) : null}
              </div>
              ) : (
                <H tag="button" type="button" onClick={v.wLogin} style={sx("background:none;border:0;padding:6px 10px;font:inherit;font-size:14px;color:#5d5294;cursor:pointer")} sHover={sx("color:#796cbf")}>
                  {v.W.login}
                </H>
              )}
            </nav>
          </div>
        </>
      ) : null}
      {v.isWelcome ? (
        <>
          <div style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311;margin-bottom:-96px")}>
            <div style={sx("max-width:1000px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid rgba(28,30,42,.12)")}>
              {" "}
              <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;color:#2b241c")}>
                Twist My{" "}
                <span style={sx("font-style:italic")}>
                  Story
                </span>
              </span>
              {" "}
              <div style={sx("display:flex;align-items:center;gap:14px;font-size:14px")}>
                {" "}
                <button type="button" className="btn btn-ghost" onClick={v.toggleLang} title={v.L.switchLang} style={sx("font-size:13px;letter-spacing:.08em;padding:6px 10px")}>
                  {v.langLabel}
                </button>
                {" "}
                <H tag="button" type="button" onClick={v.wLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer")} sHover={sx("color:#796cbf")}>
                  {v.W.login}
                </H>
                {" "}
              </div>
            </div>
            <main style={sx("max-width:1000px;margin:0 auto")}>
              <div style={sx("padding:clamp(48px,10vw,88px) clamp(16px,5vw,56px) 0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:22px")}>
                {" "}
                <span style={sx("font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#5d5294")}>
                  {v.W.kicker}
                </span>
                {" "}
                <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:clamp(48px,11vw,84px);line-height:1;color:#2b241c")}>
                  Twist My{" "}
                  <span style={sx("font-style:italic")}>
                    Story
                  </span>
                </h1>
                <p style={sx("margin:0;font-size:clamp(18px,3vw,22px);font-style:italic;color:#3a3632")}>
                  {v.L.tagline}
                </p>
                <div style={sx("display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:14px")}>
                  {" "}
                  <H tag="button" type="button" onClick={v.wOpenNew} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                    <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                      <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                    </svg>
                    <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                      {v.wStartLabel}
                    </span>
                  </H>
                  {" "}
                  <span style={sx("font-size:14px;color:#5c5750")}>
                    {v.W.have}{" "}·{" "}
                    <H tag="button" type="button" onClick={v.wLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                      {v.W.login}
                    </H>
                  </span>
                  {" "}
                </div>
              </div>
              <div style={sx("margin:clamp(56px,10vw,80px) 16px 0;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center")}>
                <p style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-size:clamp(24px,4.6vw,34px);line-height:1.15;color:#2b241c;text-wrap:balance")}>
                  {v.W.line1}
                  <br />
                  {v.W.line2}
                </p>
                <p style={sx("margin:-4px 0 0;font-size:clamp(18px,3vw,22px);font-style:italic;color:#3a3632")}>
                  {v.W.question}
                </p>
              </div>
              <div style={sx("margin:64px clamp(16px,5vw,56px) 0;display:flex;align-items:center;gap:16px")}>
                {" "}
                <span style={sx("flex:1;height:1px;background:linear-gradient(to right,transparent,rgba(28,30,42,.25))")} />
                {" "}
                <span style={sx("font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#5c5750;text-align:center")}>
                  {v.W.exLabel}
                </span>
                {" "}
                <span style={sx("flex:1;height:1px;background:linear-gradient(to left,transparent,rgba(28,30,42,.25))")} />
                {" "}
              </div>
              <div data-tms-story="" data-tms-demo="" style={sx("max-width:800px;margin:0 auto;box-sizing:border-box;padding:36px clamp(16px,4vw,48px) 40px;font-family:var(--font-body);--gutter:calc(72px + clamp(20px,5vw,56px));--measure:min(664px, calc(min(800px, 100vw) - 2*clamp(16px,4vw,48px) - var(--gutter) - 36px))")}>
                <h2 style={sx("margin:0 0 12px;font-family:var(--font-heading);font-weight:500;font-size:clamp(28px,5vw,36px);letter-spacing:-.01em")}>
                  {v.W.exTitle}
                </h2>
                <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;font-size:13px;color:#5b5f6d;margin-bottom:8px")}>
                  {" "}
                  <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                    <span style={sx("width:9px;height:9px;border-radius:50%;background:oklch(0.480 0.153 275)")} />
                    {v.W.withJulie}
                  </span>
                  {" "}
                  <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                    <span style={sx("width:9px;height:9px;border-radius:50%;background:oklch(0.600 0.160 245)")} />
                    {v.W.you}
                  </span>
                  {" "}
                  <span>
                    {v.W.perWeek}
                  </span>
                  {" "}
                </div>
                <article data-tms-article="" style={sx("container-type:inline-size;display:grid;grid-template-columns:72px var(--measure);gap:0 clamp(20px,5vw,56px);align-items:baseline")}>
                  <div data-tms-head="" style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid;margin:34px 0 22px")}>
                    <div style={sx("grid-column:2;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px")}>
                      {" "}
                      <span style={sx("font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6d7180")}>
                        {v.W.chapter}
                      </span>
                      {" "}
                      <span style={sx("font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;letter-spacing:0")}>
                        {v.W.chTitle}
                      </span>
                      {" "}
                      <span style={sx("width:44px;height:1px;margin-top:4px;background:#5d5294")} />
                      {" "}
                    </div>
                  </div>
                  <div data-tms-row="" style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid")}>
                    <span data-tms-date="" style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                      {v.W.d1}
                    </span>
                    <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.480 0.153 275)")}>
                      {v.W.p1}
                    </p>
                  </div>
                  <div data-tms-row="" style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid")}>
                    <span data-tms-date="" style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                      {v.W.d2}
                    </span>
                    <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.600 0.160 245)")}>
                      {v.W.p2}
                    </p>
                  </div>
                  <div data-tms-row="" style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid")}>
                    <span data-tms-date="" style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                      {v.W.d3}
                    </span>
                    <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.480 0.153 275)")}>
                      {v.W.p3}
                    </p>
                  </div>
                  {(v.wParas || []).map((p, __i0) => (
                    <Fragment key={__i0}>
                      <div data-tms-row="" style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid")}>
                        <span data-tms-date="" style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {p.date}
                        </span>
                        <p style={sx(`grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:${p.indent};text-align:justify;hyphens:auto;color:oklch(0.600 0.160 245)`)}>
                          {p.text}
                        </p>
                      </div>
                    </Fragment>
                  ))}
                </article>
                <div style={sx("margin-top:28px;display:flex;flex-direction:column;gap:14px;padding-bottom:20px")}>
                  {v.wNotSent ? (
                    <>
                      <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:oklch(0.600 0.160 245)")}>
                        <span style={sx("width:28px;height:0;border-top:1px solid oklch(0.600 0.160 245);flex:none")} />
                        {v.L.yourTurn}
                      </div>
                      <div style={sx("position:relative")}>
                        {" "}
                        <span data-tms-rail="" aria-hidden="true" style={sx("position:absolute;top:2px;bottom:0;left:calc(var(--gutter) - 14px);width:1px;background:linear-gradient(to bottom, oklch(0.600 0.160 245), transparent);pointer-events:none")} />
                        {" "}
                        <H tag="textarea" data-tms-editor="" ref={v.wTaRef} value={v.wDraft} onChange={v.onWDraft} onKeyDown={v.onWKey} onFocus={v.wFocus} onBlur={v.wBlur} aria-label={v.W.placeholder} style={sx("display:block;width:var(--measure);margin-left:var(--gutter);min-height:110px;box-sizing:border-box;resize:none;overflow:hidden;font:inherit;font-size:17px;line-height:1.58;tab-size:1.6em;-moz-tab-size:1.6em;padding:0;border:0;border-radius:0;background:transparent;color:oklch(0.600 0.160 245);caret-color:oklch(0.600 0.160 245);text-align:justify;hyphens:auto;outline:none")} sFocus={sx("outline:none")} />
                        {v.wPhShow ? (
                          <>
                            <div data-tms-ph="" style={sx(`position:absolute;top:${v.wPhTop};left:var(--gutter);width:var(--measure);text-indent:${v.wPhIndent};white-space:nowrap;font-style:italic;font-size:17px;line-height:1.58;color:#7c8093;pointer-events:none`)}>
                              {v.W.placeholder}
                            </div>
                          </>
                        ) : null}
                      </div>
                      <div data-tms-editor="" style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;box-sizing:border-box;width:var(--measure);margin-left:var(--gutter)")}>
                        {" "}
                        <span style={sx("font-size:12px;color:#6d7180;margin-right:auto")}>
                          {v.wCount}
                        </span>
                        {" "}
                        <H tag="button" type="button" onClick={v.wSend} disabled={v.wEmpty} style={sx("font:inherit;font-size:14px;font-weight:500;padding:8px 18px;border:1px solid #5d5294;border-radius:8px;background:none;color:#5d5294;cursor:pointer")} sHover={sx("background:#f5f4ff")}>
                          {v.W.send}
                        </H>
                        {" "}
                      </div>
                    </>
                  ) : null}
                  {v.wSent ? (
                    <>
                      <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-left:var(--gutter);font-size:14px;color:#5b5f6d")}>
                        {" "}
                        <span style={sx("width:9px;height:9px;flex:none;border-radius:50%;background:oklch(0.480 0.153 275)")} />
                        {" "}
                        <span>
                          {v.W.handOff}
                        </span>
                        {" "}
                        <span style={sx("margin-right:auto;font-feature-settings:'tnum' 1;color:#7c8093")}>
                          {v.wClock}
                        </span>
                        {" "}
                        <H tag="button" type="button" onClick={v.wRewrite} style={sx("font:inherit;font-size:14px;padding:4px 0;border:0;background:none;color:#5c5750;cursor:pointer;text-decoration:underline;text-underline-offset:3px")} sHover={sx("color:#5d5294")}>
                          {v.W.rewrite}
                        </H>
                        {" "}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
              <div style={sx("margin:0 clamp(16px,5vw,56px);height:0;border-top:1px solid transparent;border-image:linear-gradient(to right,transparent,rgba(28,30,42,.25) 30%,rgba(28,30,42,.25) 70%,transparent) 1")} />
              <div data-tms-close="" style={sx("padding:28px clamp(16px,5vw,56px) 80px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:16px")}>
                <p style={sx("margin:0 0 6px;font-family:'IM Fell English',Georgia,serif;font-size:clamp(26px,5vw,32px);line-height:1.15;color:#2b241c;text-wrap:balance")}>
                  {v.W.closeQ}
                </p>
                {" "}
                <H tag="button" type="button" onClick={v.wOpenNew} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                  <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                    <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                  </svg>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                    {v.wCloseLabel}
                  </span>
                </H>
                {" "}
                <span style={sx("font-size:14px;color:#5c5750")}>
                  {v.W.have}{" "}·{" "}
                  <H tag="button" type="button" onClick={v.wLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                    {v.W.login}
                  </H>
                </span>
                {" "}
              </div>
            </main>
            <footer style={sx("padding:18px 40px;border-top:1px solid rgba(28,30,42,.12);display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;font-size:12px")}>
              {" "}
              <a href={v.lgLegal} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                {v.W.legal}
              </a>
              {" "}
              <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                {v.W.terms}
              </a>
              {" "}
              <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                {v.W.privacy}
              </a>
              {" "}
            </footer>
          </div>
        </>
      ) : null}
      {v.isWSignup ? (
        <>
          <div style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311;margin-bottom:-96px")}>
            <div style={sx("max-width:1000px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid rgba(28,30,42,.12)")}>
              {" "}
              <span role="link" tabIndex="0" onClick={v.wBack} style={sx("cursor:pointer;font-family:'IM Fell English',Georgia,serif;font-size:24px;color:#2b241c")}>
                Twist My{" "}
                <span style={sx("font-style:italic")}>
                  Story
                </span>
              </span>
              {" "}
              <button type="button" className="btn btn-ghost" onClick={v.toggleLang} title={v.L.switchLang} style={sx("font-size:13px;letter-spacing:.08em;padding:6px 10px")}>
                {v.langLabel}
              </button>
              {" "}
            </div>
            <div style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:10px clamp(8px,3vw,32px) 0;display:flex")}>
              <H tag="button" type="button" onClick={v.wBack} aria-label={v.W.back} style={sx("font:inherit;font-size:15px;min-height:44px;display:inline-flex;align-items:center;gap:6px;padding:0 10px 0 4px;background:none;border:0;border-radius:999px;color:#5d5294;cursor:pointer")} sHover={sx("background:#efedf8")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                {v.W.back}
              </H>
            </div>
            <main style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:clamp(8px, min(6vw, 3vh), 48px) clamp(16px,5vw,56px) clamp(16px,4vh,64px);display:flex;flex-direction:column;align-items:center;text-align:center;gap:clamp(8px,1.6vh,14px)")}>
              <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:clamp(36px,7vw,48px);line-height:1.08;color:#2b241c;text-wrap:balance")}>
                {v.W.signupHead}
              </h1>
              {v.wHasRecap ? (
                <>
                  <div style={sx("display:flex;align-items:center;gap:14px;margin:4px 0 0")}>
                    {" "}
                    <span style={sx("width:28px;height:0;border-top:1px solid rgba(28,30,42,.3);flex:none")} />
                    {" "}
                    <span style={sx("font-size:16px;font-style:italic;color:#3a3632")}>
                      {v.wRecap}
                    </span>
                    {" "}
                    <span style={sx("width:28px;height:0;border-top:1px solid rgba(28,30,42,.3);flex:none")} />
                    {" "}
                  </div>
                </>
              ) : null}
              <div style={sx("width:260px;max-width:100%;display:flex;flex-direction:column;gap:8px;margin-top:clamp(6px,2vh,22px)")}>
                {" "}
                <H tag="input" type="text" autoComplete="given-name" value={v.wFirst} onChange={v.onWFirst} placeholder={v.W.phFirst} aria-label={v.W.phFirst} style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid ${v.wFirstLine};border-radius:0;background:none;outline:none`)} sFocus={sx("border-bottom-color:#5d5294")} />
                {v.wErrFirst ? (
                  <>
                    <span style={sx("font-size:13px;color:#9a3b2f;margin-top:-4px")}>
                      {v.wErrFirstText}
                    </span>
                  </>
                ) : null}
                {" "}
                <H tag="input" type="email" autoComplete="email" value={v.wEmail} onChange={v.onWEmail} placeholder={v.W.phEmail} aria-label={v.W.phEmail} style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid ${v.wEmailLine};border-radius:0;background:none;outline:none`)} sFocus={sx("border-bottom-color:#5d5294")} />
                {v.wErrEmail ? (
                  <>
                    <span style={sx("font-size:13px;color:#9a3b2f;margin-top:-4px")}>
                      {v.wErrEmailText}
                    </span>
                  </>
                ) : null}
                {" "}
                <div style={sx("position:relative")}>
                  <H tag="input" type={v.wPwShowType} value={v.wPw} onChange={v.onWPw} autoComplete="new-password" placeholder={v.W.phPassword} aria-label={v.W.phPassword} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;padding-left:36px;padding-right:36px")} sFocus={sx("border-bottom-color:#5d5294")} />
                  <H tag="button" type="button" onClick={v.wPwToggle} aria-label={v.wPwShowLabel} title={v.wPwShowLabel} style={sx("position:absolute;right:-6px;top:50%;transform:translateY(-50%);width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:50%;color:#5c5750;cursor:pointer")} sHover={sx("color:#5d5294;background:#efedf8")}>
                    {v.wPwShow ? (
                      <>
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 3l18 18" />
                          <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" />
                          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                        </svg>
                      </>
                    ) : null}
                    {v.wPwShowNot ? (
                      <>
                        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </>
                    ) : null}
                  </H>
                </div>
                {" "}
                <span style={sx(`font-size:13px;color:${v.wPwHintColor};margin-top:-4px`)}>
                  {v.W.pwMin}
                </span>
                {" "}
              </div>
              <div style={sx("margin-top:clamp(4px,1.4vh,14px)")}>
                <H tag="button" type="button" onClick={v.wFinish} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 34px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                    {v.wStartLabel}
                  </span>
                </H>
              </div>
              {v.socialOn ? (
              <div style={sx("display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:8px")}>
                <H tag="button" type="button" onClick={v.wSocialG} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(28,30,42,.22);background:#fffdf8;color:#141311;cursor:pointer")} sHover={sx("border-color:#5d5294")}>
                  {v.W.google}
                </H>
                <H tag="button" type="button" onClick={v.wSocialA} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(28,30,42,.22);background:#fffdf8;color:#141311;cursor:pointer")} sHover={sx("border-color:#5d5294")}>
                  {v.W.apple}
                </H>
              </div>
              ) : null}
              {" "}
              <span style={sx("margin-top:clamp(2px,1.2vh,14px);font-size:14px;color:#5c5750")}>
                {v.W.have}{" "}·{" "}
                <H tag="button" type="button" onClick={v.wLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                  {v.W.login}
                </H>
              </span>
              {" "}
              <span style={sx("font-size:12px;color:#6d7180")}>
                {v.W.agree}{" "}
                <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                  {v.W.terms}
                </a>
                {" "}{v.W.agreeAnd}{" "}
                <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                  {v.W.privacyPolicy}
                </a>
                .
              </span>
              {" "}
            </main>
          </div>
        </>
      ) : null}
      {v.isWName ? (
        <>
          <div style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311;margin-bottom:-96px")}>
            <div style={sx("max-width:1000px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid rgba(28,30,42,.12)")}>
              {" "}
              <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;color:#2b241c")}>
                Twist My{" "}
                <span style={sx("font-style:italic")}>
                  Story
                </span>
              </span>
              {" "}
              <button type="button" className="btn btn-ghost" onClick={v.toggleLang} title={v.L.switchLang} style={sx("font-size:13px;letter-spacing:.08em;padding:6px 10px")}>
                {v.langLabel}
              </button>
              {" "}
            </div>
            <div style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:10px clamp(8px,3vw,32px) 0;display:flex")}>
              <H tag="button" type="button" onClick={v.wNameBack} aria-label={v.W.back} style={sx("font:inherit;font-size:15px;min-height:44px;display:inline-flex;align-items:center;gap:6px;padding:0 10px 0 4px;background:none;border:0;border-radius:999px;color:#5d5294;cursor:pointer")} sHover={sx("background:#efedf8")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                {v.W.back}
              </H>
            </div>
            <main style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:clamp(40px,8vw,72px) clamp(16px,5vw,56px) 64px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
              <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:clamp(36px,7vw,48px);line-height:1.08;color:#2b241c;text-wrap:balance")}>
                {v.W.nameHead}
              </h1>
              <p style={sx("margin:0;font-size:17px;font-style:italic;color:#3a3632;text-wrap:pretty")}>
                {v.W.nameLead}
              </p>
              <div style={sx("width:260px;max-width:100%;margin-top:22px")}>
                <H tag="input" type="text" autoComplete="given-name" value={v.wNameVal} onChange={v.onWName} onKeyDown={v.wNameEnter} placeholder={v.W.phFirst} aria-label={v.W.phFirst} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none")} sFocus={sx("border-bottom-color:#5d5294")} />
              </div>
              <div style={sx("margin-top:14px")}>
                <H tag="button" type="button" onClick={v.wNameGo} style={sx(`font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 34px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;opacity:${v.wNameOp};transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1), opacity .2s ease`)} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                    {v.W.nameGo}
                  </span>
                </H>
              </div>
            </main>
          </div>
        </>
      ) : null}
      {v.isWLogin ? (
        <>
          <div style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311;margin-bottom:-96px")}>
            <div style={sx("max-width:1000px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid rgba(28,30,42,.12)")}>
              {" "}
              <span role="link" tabIndex="0" onClick={v.wLoginBack} style={sx("cursor:pointer;font-family:'IM Fell English',Georgia,serif;font-size:24px;color:#2b241c")}>
                Twist My{" "}
                <span style={sx("font-style:italic")}>
                  Story
                </span>
              </span>
              {" "}
              <button type="button" className="btn btn-ghost" onClick={v.toggleLang} title={v.L.switchLang} style={sx("font-size:13px;letter-spacing:.08em;padding:6px 10px")}>
                {v.langLabel}
              </button>
              {" "}
            </div>
            <div style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:10px clamp(8px,3vw,32px) 0;display:flex")}>
              <H tag="button" type="button" onClick={v.wLoginBack} aria-label={v.W.back} style={sx("font:inherit;font-size:15px;min-height:44px;display:inline-flex;align-items:center;gap:6px;padding:0 10px 0 4px;background:none;border:0;border-radius:999px;color:#5d5294;cursor:pointer")} sHover={sx("background:#efedf8")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                {v.W.back}
              </H>
            </div>
            <main style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:clamp(12px, min(8vw, 6vh), 72px) clamp(16px,5vw,56px) clamp(16px,4vh,64px);display:flex;flex-direction:column;align-items:center;text-align:center;gap:clamp(8px,1.8vh,14px)")}>
              {v.wLoginAsk ? (
                <>
                  <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:clamp(36px,7vw,48px);line-height:1.08;color:#2b241c;text-wrap:balance")}>
                    {v.W.loginHead}
                  </h1>
                  <p style={sx("margin:0;font-size:17px;font-style:italic;color:#3a3632;text-wrap:pretty")}>
                    {v.W.loginLead}
                  </p>
                  <div style={sx("width:260px;max-width:100%;display:flex;flex-direction:column;gap:14px;margin-top:clamp(8px,2.6vh,22px)")}>
                    {" "}
                    <H tag="input" type="email" autoComplete="email" value={v.wLoginEmail} onChange={v.onWLoginEmail} placeholder={v.W.phEmail} aria-label={v.W.phEmail} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none")} sFocus={sx("border-bottom-color:#5d5294")} />
                    {" "}
                    <div style={sx("position:relative")}>
                      <H tag="input" type={v.wLoginPwShowType} value={v.wLoginPw} onChange={v.onWLoginPw} autoComplete="current-password" onKeyDown={v.wLoginEnter} placeholder={v.W.phPassword} aria-label={v.W.phPassword} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;padding-left:36px;padding-right:36px")} sFocus={sx("border-bottom-color:#5d5294")} />
                      <H tag="button" type="button" onClick={v.wLoginPwToggle} aria-label={v.wLoginPwShowLabel} title={v.wLoginPwShowLabel} style={sx("position:absolute;right:-6px;top:50%;transform:translateY(-50%);width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:50%;color:#5c5750;cursor:pointer")} sHover={sx("color:#5d5294;background:#efedf8")}>
                        {v.wLoginPwShow ? (
                          <>
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 3l18 18" />
                              <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" />
                              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                            </svg>
                          </>
                        ) : null}
                        {v.wLoginPwShowNot ? (
                          <>
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </>
                        ) : null}
                      </H>
                    </div>
                  </div>
                  {v.wLoginErr ? (
                    <>
                      <p style={sx("margin:0;font-size:14px;color:#9a3b2f")}>
                        {v.wLoginErrText}
                      </p>
                    </>
                  ) : null}
                  <div style={sx("margin-top:10px;display:flex;flex-direction:column;align-items:center;gap:10px")}>
                    <H tag="button" type="button" onClick={v.wLoginDone} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 34px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                        {v.W.login}
                      </span>
                    </H>
                    <H tag="button" type="button" onClick={v.wForgot} style={sx("background:none;border:0;padding:4px 6px;font:inherit;font-size:13px;color:#6d7180;cursor:pointer")} sHover={sx("color:#5d5294;text-decoration:underline")}>
                      {v.W.forgot}
                    </H>
                  </div>
                  {v.socialOn ? (
                  <div style={sx("display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:8px")}>
                    <H tag="button" type="button" onClick={v.wLoginG} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(28,30,42,.22);background:#fffdf8;color:#141311;cursor:pointer")} sHover={sx("border-color:#5d5294")}>
                      {v.W.google}
                    </H>
                    <H tag="button" type="button" onClick={v.wLoginA} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(28,30,42,.22);background:#fffdf8;color:#141311;cursor:pointer")} sHover={sx("border-color:#5d5294")}>
                      {v.W.apple}
                    </H>
                  </div>
                  ) : null}
                  {" "}
                  <span style={sx("margin-top:14px;font-size:14px;color:#5c5750")}>
                    {v.W.noAccount}{" "}·{" "}
                    <H tag="button" type="button" onClick={v.wLoginToNew} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                      {v.W.createAccount}
                    </H>
                  </span>
                  {" "}
                </>
              ) : null}
              {" "}
              {v.wForgotSent ? (
                <>
                  <p style={sx("margin:0;font-size:17px;color:#3a3632;text-wrap:pretty;max-width:440px")}>
                    {v.W.resetSentPre}
                    <span style={sx("font-style:italic;color:#5d5294")}>
                      {v.wLoginEmailShown}
                    </span>
                    .
                  </p>
                  <p style={sx("margin:0;font-size:15px;color:#5c5750;text-wrap:pretty;max-width:440px")}>
                    {v.W.resetHint}
                  </p>
                  <div style={sx("margin-top:18px")}>
                    <H tag="button" type="button" onClick={v.wBackToLogin} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 34px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                        {v.W.backToLogin}
                      </span>
                    </H>
                  </div>
                  {" "}
                  <span style={sx("margin-top:8px;font-size:14px;color:#5c5750")}>
                    <H tag="button" type="button" onClick={v.wResend} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                      {v.wResendLabel}
                    </H>
                  </span>
                  {" "}
                </>
              ) : null}
              {" "}
            </main>
          </div>
        </>
      ) : null}
      {v.isDash ? (
        <>
          <main style={sx("max-width:1000px;margin:0 auto;padding:clamp(24px,5vw,56px) clamp(16px,4vw,48px) 0;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311")}>
            <header data-tms-dashhead="" style={sx("display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px 24px;padding-bottom:12px;border-bottom:1px solid #141311;margin-bottom:0")}>
              <h1 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-size:clamp(32px,5vw,40px);margin:0;font-weight:400;letter-spacing:-.01em")}>
                {v.L.myStories}
              </h1>
              {" "}
              {v.dashFull ? (
                <>
                  <H tag="button" type="button" onClick={v.askNew} style={sx("background:none;border:0;border-bottom:1px solid currentColor;font:inherit;font-style:italic;font-size:17px;color:inherit;cursor:pointer;padding:0 0 1px")} sHover={sx("color:var(--color-accent)")}>
                    <span data-tms-long="">
                      {v.L.beginNew}
                    </span>
                    <span data-tms-short="" style={sx("display:none")}>
                      {v.L.beginNewShort}
                    </span>
                  </H>
                </>
              ) : null}
              {" "}
            </header>
            <div style={sx("height:0;border-top:1px solid #141311;margin:2px 0 36px")} />
            <p style={sx("margin:-24px 0 32px;font-size:15px;font-style:italic;color:#5c5750")}>
              {v.L.tagline}
            </p>
            {v.dashEmpty ? (
              <>
                <section style={sx("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding:clamp(40px,8vw,80px) 0 clamp(56px,10vw,104px)")}>
                  <p style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-size:clamp(26px,5vw,32px);line-height:1.15;color:#2b241c;text-wrap:balance")}>
                    {v.L.emptyHead}
                  </p>
                  {" "}
                  <span style={sx("height:10px")} />
                  {" "}
                  <H tag="button" type="button" onClick={v.askNew} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                    <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                      <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                    </svg>
                    <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                      {v.emptyCtaLabel}
                    </span>
                  </H>
                  {" "}
                </section>
              </>
            ) : null}
            {v.dashFull ? (
              <>
                {v.hasInvites ? (
                  <>
                    <section style={sx("display:flex;flex-direction:column;gap:12px;margin-bottom:36px")}>
                      <h2 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;margin:0 0 6px;font-size:13px;font-weight:400;letter-spacing:.18em;text-transform:uppercase;color:var(--color-accent)")}>
                        {v.invitesHead}
                      </h2>
                      {(v.invites || []).map((c, __i0) => (
                        <Fragment key={__i0}>
                          <div style={sx("background:#fffdf8;border:1px solid var(--color-accent);box-shadow:0 1px 0 var(--color-accent-800);padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px")}>
                            <div style={sx("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                              <span style={sx("flex:none;background:var(--color-accent);color:#fffdf8;font-size:10px;letter-spacing:.22em;text-transform:uppercase;padding:4px 9px 3px")}>
                                {v.L.inviteTag}
                              </span>
                              <span style={sx("font-size:13px;font-style:italic;color:#5c5750")}>
                                {c.fromLine}
                              </span>
                            </div>
                            <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap")}>
                              {c.title}
                            </div>
                            {c.hasExcerpt ? (
                              <>
                                <p style={sx(`margin:2px 0 0;font-size:15px;line-height:1.55;color:${c.ink};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden`)}>
                                  {c.excerpt}
                                </p>
                              </>
                            ) : null}
                            <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                              {" "}
                              <span style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                                {c.meta}
                              </span>
                              {" "}
                              <div style={sx("display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px;margin:-6px 0")}>
                                {" "}
                                {c.hasExcerpt ? (
                                  <>
                                    <H tag="button" type="button" onClick={c.read} style={sx("background:none;border:0;padding:0;font:inherit;font-size:15px;font-style:italic;color:var(--color-accent);cursor:pointer")} sHover={sx("color:#141311")}>
                                      {v.L.inviteRead}
                                    </H>
                                  </>
                                ) : null}
                                {" "}
                                <H tag="button" type="button" onClick={c.decline} style={sx("background:none;border:0;padding:6px 2px;font:inherit;font-size:15px;color:#5c5750;cursor:pointer")} sHover={sx("color:#141311")}>
                                  {v.L.joinDecline}
                                </H>
                                {" "}
                                <button type="button" className="btn btn-primary" onClick={c.accept} style={sx("padding:4px 10px;font-size:13px;min-height:0")}>
                                  {v.L.inviteAccept}
                                </button>
                                {" "}
                              </div>
                            </div>
                          </div>
                        </Fragment>
                      ))}
                      {(v.declines || []).map((c, __i0) => (
                        <Fragment key={__i0}>
                          <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} style={sx("background:#fffdf8;border:1px solid var(--color-accent);box-shadow:0 1px 0 var(--color-accent-800);padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px;cursor:pointer;transition:border-color .15s, box-shadow .15s")} sHover={sx("border-color:var(--color-accent-200);box-shadow:1px 3px 8px -2px rgba(84,72,150,.2)")}>
                            <div style={sx("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                              <span style={sx("flex:none;background:#fffdf8;color:var(--color-accent);border:1px solid var(--color-accent);font-size:10px;letter-spacing:.22em;text-transform:uppercase;padding:3px 8px 2px")}>
                                {c.kicker}
                              </span>
                              <span style={sx("font-size:13px;font-style:italic;color:#5c5750")}>
                                {c.line}
                              </span>
                            </div>
                            <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap")}>
                              {c.title}
                            </div>
                            <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                              {" "}
                              <span style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                                {c.kept}
                              </span>
                              {" "}
                              <span aria-hidden="true" style={sx("font-size:15px;font-style:italic;color:var(--color-accent)")}>
                                {v.L.inviteOtherCta}
                              </span>
                              {" "}
                            </div>
                          </H>
                        </Fragment>
                      ))}
                    </section>
                  </>
                ) : null}
                <div style={sx("display:flex;flex-direction:column;gap:38px")}>
                  {v.hasMineSec ? (
                    <>
                      <section style={sx("display:flex;flex-direction:column;gap:12px")}>
                        <h2 style={sx(`font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;margin:0 0 6px;font-size:13px;font-weight:400;letter-spacing:.18em;text-transform:uppercase;color:${v.myPenColor}`)}>
                          {v.L.yourPen}
                        </h2>
                        {(v.mine || []).map((c, __i0) => (
                          <Fragment key={__i0}>
                            {c.isUrgent ? (
                              <>
                                <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("background:#fffdf8;border:1px solid var(--color-accent);box-shadow:0 1px 0 var(--color-accent-800);padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px;box-sizing:border-box;cursor:pointer;transition:border-color .15s, box-shadow .15s")} sHover={sx("border-color:var(--color-accent-200);box-shadow:1px 3px 8px -2px rgba(84,72,150,.2)")}>
                                  <div style={sx("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                                    <span style={sx("flex:none;background:var(--color-accent);color:#fffdf8;font-size:10px;letter-spacing:.22em;text-transform:uppercase;padding:4px 9px 3px")}>
                                      {c.graceTag}
                                    </span>
                                    <span style={sx("display:inline-flex;align-items:center;gap:6px;font-size:13px;font-style:italic;color:var(--color-accent);font-variant-numeric:tabular-nums")}>
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                                        <circle cx="12" cy="14" r="7.5" />
                                        <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                                      </svg>
                                      {c.bigLeft}
                                    </span>
                                  </div>
                                  <div style={sx("display:flex;align-items:flex-start;gap:8px;margin-top:2px")}>
                                    <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap;flex:1;min-width:0")}>
                                      {c.title}
                                    </div>
                                    {c.canShare ? (
                                      <>
                                        <H tag="button" type="button" onClick={c.share} onKeyDown={c.shareKey} aria-label={v.L.shareCta} title={v.L.shareCta} style={sx(`flex:none;display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:2px;margin:2px -4px 0 0;font:inherit;font-size:14px;line-height:1;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                                          <svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                                            <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                                          </svg>
                                          {v.L.shareShort}
                                        </H>
                                      </>
                                    ) : null}
                                    {c.showPencil ? (
                                      <>
                                        <H tag="button" type="button" onClick={c.editTitle} onKeyDown={c.editKey} aria-label={v.L.editStoryTitle} title={v.L.editStoryTitle} style={sx(`flex:none;background:none;border:0;padding:2px;margin:-2px -4px 0 0;line-height:0;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                                            <path d="M14 8l3 3" />
                                          </svg>
                                        </H>
                                      </>
                                    ) : null}
                                  </div>
                                  <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                                    {" "}
                                    <span style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                                      {c.withLine}
                                    </span>
                                    {" "}
                                    <span aria-hidden="true" style={sx(`font-size:15px;font-style:italic;color:var(--color-accent);opacity:${c.ctaOpacity};transition:opacity .16s ease`)}>
                                      {c.cta}
                                    </span>
                                    {" "}
                                  </div>
                                </H>
                              </>
                            ) : null}
                            {c.isClaim ? (
                              <>
                                <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("background:#fffdf8;border:1px solid var(--color-accent);box-shadow:0 1px 0 var(--color-accent-800);padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px;min-height:136px;box-sizing:border-box;cursor:pointer;transition:border-color .15s, box-shadow .15s")} sHover={sx("border-color:var(--color-accent-200);box-shadow:1px 3px 8px -2px rgba(84,72,150,.2)")}>
                                  <div style={sx("display:flex;align-items:center;gap:10px;flex-wrap:wrap")}>
                                    <span style={sx("flex:none;background:var(--color-accent);color:#fffdf8;font-size:10px;letter-spacing:.22em;text-transform:uppercase;padding:4px 9px 3px")}>
                                      {c.claimTag}
                                    </span>
                                    <span style={sx("display:inline-flex;align-items:center;gap:6px;font-size:13px;font-style:italic;color:var(--color-accent);font-variant-numeric:tabular-nums")}>
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                                        <circle cx="12" cy="14" r="7.5" />
                                        <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                                      </svg>
                                      {c.claimLeft}
                                    </span>
                                  </div>
                                  <div style={sx("display:flex;align-items:flex-start;gap:8px")}>
                                    <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap;flex:1;min-width:0")}>
                                      {c.title}
                                    </div>
                                    {c.canShare ? (
                                      <>
                                        <H tag="button" type="button" onClick={c.share} onKeyDown={c.shareKey} aria-label={v.L.shareCta} title={v.L.shareCta} style={sx(`flex:none;display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:2px;margin:2px -4px 0 0;font:inherit;font-size:14px;line-height:1;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                                          <svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                                            <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                                          </svg>
                                          {v.L.shareShort}
                                        </H>
                                      </>
                                    ) : null}
                                    {c.showPencil ? (
                                      <>
                                        <H tag="button" type="button" onClick={c.editTitle} onKeyDown={c.editKey} aria-label={v.L.editStoryTitle} title={v.L.editStoryTitle} style={sx(`flex:none;background:none;border:0;padding:2px;margin:-2px -4px 0 0;line-height:0;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                                            <path d="M14 8l3 3" />
                                          </svg>
                                        </H>
                                      </>
                                    ) : null}
                                  </div>
                                  <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                                    {" "}
                                    <span style={sx("font-size:14px;font-style:italic;color:#3a3632;flex:1;min-width:14ch")}>
                                      {c.claimTitle}
                                    </span>
                                    {" "}
                                    <span aria-hidden="true" style={sx("font-size:15px;font-style:italic;color:var(--color-accent)")}>
                                      {c.cta}
                                    </span>
                                    {" "}
                                  </div>
                                </H>
                              </>
                            ) : null}
                            {c.notGrace ? (
                              <>
                                <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("background:#fffdf8;border:1px solid #d9d2c5;box-shadow:0 1px 0 #e6e0d4;padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px;cursor:pointer;transition:border-color .15s, box-shadow .15s, background .15s")} sHover={sx("border-color:#141311;box-shadow:1px 3px 8px -2px rgba(63,52,36,.16);background:#fffefd")}>
                                  {c.isGranted ? (
                                    <>
                                      <div style={sx("display:flex;align-items:center;gap:9px;margin-bottom:2px;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--color-accent)")}>
                                        <span style={sx("flex:none;background:var(--color-accent);color:#fffdf8;letter-spacing:.22em;padding:4px 9px 3px")}>
                                          {c.claimTag}
                                        </span>
                                        {c.grantedTag}
                                      </div>
                                    </>
                                  ) : null}
                                  {c.isClaimed ? (
                                    <>
                                      <div style={sx("display:flex;align-items:center;gap:9px;margin-bottom:2px;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--color-accent)")}>
                                        <span style={sx("flex:none;background:var(--color-accent);color:#fffdf8;letter-spacing:.22em;padding:4px 9px 3px")}>
                                          {c.claimTag}
                                        </span>
                                        <span style={sx("display:inline-flex;align-items:center;gap:6px;letter-spacing:normal;font-size:13px;font-style:italic;text-transform:none;color:var(--color-accent);font-variant-numeric:tabular-nums")}>
                                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                                            <circle cx="12" cy="14" r="7.5" />
                                            <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                                          </svg>
                                          {c.claimedLeft}
                                        </span>
                                      </div>
                                    </>
                                  ) : null}
                                  <div style={sx("display:flex;align-items:flex-start;gap:8px")}>
                                    <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap;flex:1;min-width:0")}>
                                      {c.title}
                                    </div>
                                    {c.canShare ? (
                                      <>
                                        <H tag="button" type="button" onClick={c.share} onKeyDown={c.shareKey} aria-label={v.L.shareCta} title={v.L.shareCta} style={sx(`flex:none;display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:2px;margin:2px -4px 0 0;font:inherit;font-size:14px;line-height:1;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                                          <svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                                            <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                                          </svg>
                                          {v.L.shareShort}
                                        </H>
                                      </>
                                    ) : null}
                                    {c.showPencil ? (
                                      <>
                                        <H tag="button" type="button" onClick={c.editTitle} onKeyDown={c.editKey} aria-label={v.L.editStoryTitle} title={v.L.editStoryTitle} style={sx(`flex:none;background:none;border:0;padding:2px;margin:-2px -4px 0 0;line-height:0;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                                            <path d="M14 8l3 3" />
                                          </svg>
                                        </H>
                                      </>
                                    ) : null}
                                  </div>
                                  {c.notGranted ? (
                                    <>
                                      <div style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                                        {c.sub}
                                      </div>
                                    </>
                                  ) : null}
                                  <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                                    {" "}
                                    <span style={sx(`display:inline-flex;align-items:center;gap:8px;font-size:14px;color:${c.clockColor};font-variant-numeric:tabular-nums`)}>
                                      {c.urgent ? (
                                        <>
                                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                                            <circle cx="12" cy="14" r="7.5" />
                                            <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                                          </svg>
                                        </>
                                      ) : null}
                                      {c.isClaimed ? (
                                        <>
                                          <span style={sx("font-style:italic;color:#3a3632")}>
                                            {c.sub}
                                          </span>
                                        </>
                                      ) : null}
                                      {c.notClaimedCard ? (
                                        <>
                                          {c.clock}
                                        </>
                                      ) : null}
                                    </span>
                                    {" "}
                                    <span aria-hidden="true" style={sx(`font-size:15px;font-style:italic;color:var(--color-accent);opacity:${c.ctaOpacity};transition:opacity .16s ease`)}>
                                      {c.cta}
                                    </span>
                                    {" "}
                                  </div>
                                </H>
                              </>
                            ) : null}
                          </Fragment>
                        ))}
                      </section>
                    </>
                  ) : null}
                  {v.hasTheirsSec ? (
                    <>
                      <section style={sx("display:flex;flex-direction:column")}>
                        <h2 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;margin:0 0 6px;font-size:13px;font-weight:400;letter-spacing:.18em;text-transform:uppercase;color:#5c5750")}>
                          {v.L.theirPen}
                        </h2>
                        {(v.theirs || []).map((c, __i0) => (
                          <Fragment key={__i0}>
                            <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:18px;padding:13px 0;border-bottom:1px solid #ece6da;color:#3a3632;cursor:pointer;transition:transform .15s ease, color .15s ease")} sHover={sx("transform:translateX(4px);color:#141311")}>
                              {" "}
                              <span style={sx("display:inline-flex;align-items:baseline;gap:10px;font-size:18px;min-width:0")}>
                                <span style={sx(`width:8px;height:8px;border-radius:50%;flex:none;align-self:center;background:${c.theirColor}`)} />
                                {c.isUrgent ? (
                                  <>
                                    <span style={sx("flex:none;align-self:center;font-size:10px;letter-spacing:.22em;text-transform:uppercase;background:#141311;color:#fffdf8;padding:3px 7px 2px")}>
                                      {c.graceTag}
                                    </span>
                                  </>
                                ) : null}
                                <span>
                                  {c.title}
                                </span>
                                <span style={sx("font-size:13px;font-style:italic;color:#5c5750")}>
                                  {c.sub}
                                </span>
                              </span>
                              {" "}
                              <span style={sx("font-size:13px;color:#5c5750;font-variant-numeric:tabular-nums;flex:none")}>
                                {c.isUrgent ? (
                                  <>
                                    {c.graceLeftText}
                                  </>
                                ) : null}
                                {c.notGrace ? (
                                  <>
                                    {c.clock}
                                  </>
                                ) : null}
                              </span>
                              {" "}
                            </H>
                          </Fragment>
                        ))}
                        <p style={sx("margin:12px 0 0;font-size:15px;font-style:italic;color:#5c5750;line-height:1.5")}>
                          {v.theirsNote}
                        </p>
                      </section>
                    </>
                  ) : null}
                  {v.hasAsleep ? (
                    <>
                      <section style={sx("display:flex;flex-direction:column")}>
                        <h2 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;margin:0 0 6px;font-size:13px;font-weight:400;letter-spacing:.18em;text-transform:uppercase;color:#5c5750")}>
                          {v.L.asleepSection}
                        </h2>
                        {(v.asleep || []).map((c, __i0) => (
                          <Fragment key={__i0}>
                            <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("display:flex;align-items:flex-end;justify-content:space-between;gap:18px;padding:13px 0;border-bottom:1px dashed #cbbfa8;color:#5c5750;cursor:pointer;transition:transform .15s ease, color .15s ease, border-color .15s ease")} sHover={sx("transform:translateX(4px);color:#141311;border-bottom-color:var(--color-accent)")}>
                              {" "}
                              <span style={sx("display:flex;flex-direction:column;gap:3px;min-width:0")}>
                                <span style={sx("display:inline-flex;align-items:baseline;gap:10px;font-size:18px;min-width:0")}>
                                  <span style={sx(`width:8px;height:8px;border-radius:50%;flex:none;align-self:center;background:${c.theirColor}`)} />
                                  <span style={sx("color:#141311")}>
                                    {c.title}
                                  </span>
                                  <span style={sx("font-size:13px;font-style:italic;color:#5c5750")}>
                                    {c.sub}
                                  </span>
                                </span>
                                <span style={sx("font-size:13px;color:#3a3632;font-variant-numeric:tabular-nums;padding-left:18px")}>
                                  {c.clock}
                                </span>
                              </span>
                              {" "}
                              <span aria-hidden="true" style={sx(`font-size:14px;font-style:italic;color:var(--color-accent);flex:none;opacity:${c.ctaOpacity};transition:opacity .16s ease`)}>
                                {c.cta}
                              </span>
                              {" "}
                            </H>
                          </Fragment>
                        ))}
                      </section>
                    </>
                  ) : null}
                </div>
                {v.hasEnded ? (
                  <>
                    <footer style={sx("margin-top:48px;padding-top:20px;border-top:1px solid #d9d2c5;display:flex;justify-content:center")}>
                      {" "}
                      <H tag="button" type="button" onClick={v.goArchive} style={sx("display:inline-flex;align-items:center;gap:10px;background:none;color:#141311;font:inherit;font-size:15px;font-style:italic;padding:10px 22px;border:1px solid #141311;border-radius:2px;cursor:pointer")} sHover={sx("background:#fffdf8;color:var(--color-accent);border-color:var(--color-accent)")}>
                        {v.libraryLabel}
                      </H>
                      {" "}
                    </footer>
                  </>
                ) : null}
              </>
            ) : null}
          </main>
          <footer style={sx("padding:28px 20px 32px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;font-size:12px")}>
            <a href={v.lgLegal} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.legal}</a>
            <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.terms}</a>
            <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.privacy}</a>
          </footer>
        </>
      ) : null}
      {v.isSub ? (
        <>
          <div className="dialog-backdrop" data-tms-subbd="" onClick={v.subBack} style={sx("z-index:40;position:fixed;inset:0;height:100dvh;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
            <div className="dialog" data-tms-subdlg="" role="dialog" aria-label="Abonnement" onClick={v.stop} style={sx("gap:16px;display:flex;flex-direction:column;flex:none;width:440px;max-width:calc(100vw - 32px);max-height:calc(100dvh - 32px);margin:auto;overflow-y:auto;box-sizing:border-box;font-family:'EB Garamond','Iowan Old Style',Georgia,serif")}>
              <div style={sx("display:flex;flex-direction:column;gap:8px")}>
                <div data-tms-subhead="" style={sx("font-family:'IM Fell English',Georgia,serif;font-size:28px;line-height:1.15;text-wrap:wrap")}>
                  {v.L.subPage.head}
                </div>
              </div>
              <div style={sx("border:1px solid rgba(28,30,42,.14);border-radius:10px;padding:18px;display:flex;flex-direction:column;gap:14px;background:#fffdf8")}>
                <div style={sx("display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 12px")}>
                  {" "}
                  <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:22px;color:#2b241c")}>
                    {v.L.subPage.plan}
                  </span>
                  {" "}
                  <span style={sx("display:flex;align-items:baseline;gap:5px")}>
                    <span style={sx("font-size:26px;line-height:1;font-feature-settings:'tnum' 1")}>
                      {v.L.subPage.price}
                    </span>
                    <span style={sx("font-size:14px;color:#5c5750")}>
                      {v.L.subPage.per}
                    </span>
                  </span>
                  {" "}
                </div>
                <div style={sx("display:flex;flex-direction:column;gap:8px;font-size:16px;line-height:1.4")}>
                  <div style={sx("display:flex;gap:10px;align-items:baseline")}>
                    <span style={sx("width:6px;height:6px;border-radius:50%;background:#5d5294;flex:none;transform:translateY(-2px)")} />
                    <span>
                      {v.L.subPage.b1}
                    </span>
                  </div>
                  <div style={sx("display:flex;gap:10px;align-items:baseline")}>
                    <span style={sx("width:6px;height:6px;border-radius:50%;background:#5d5294;flex:none;transform:translateY(-2px)")} />
                    <span>
                      {v.L.subPage.b2}
                    </span>
                  </div>
                  <div style={sx("display:flex;gap:10px;align-items:baseline")}>
                    <span style={sx("width:6px;height:6px;border-radius:50%;background:#5d5294;flex:none;transform:translateY(-2px)")} />
                    <span>
                      {v.L.subPage.b3}
                    </span>
                  </div>
                </div>
              </div>
              <p style={sx("margin:0;font-size:15px;line-height:1.45;color:#5c5750;text-align:center;text-wrap:pretty")}>
                {v.L.subPage.free}
              </p>
              <div style={sx("display:flex;flex-direction:column;gap:6px")}>
                {" "}
                <H tag="button" type="button" onClick={v.subGo} style={sx("font:inherit;width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;padding:10px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:var(--color-accent-200);transform:translateY(0)")}>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                    {v.L.subPage.cta}
                  </span>
                </H>
                {" "}
                <H tag="button" type="button" onClick={v.subBack} style={sx("font:inherit;font-size:15px;background:none;border:0;padding:8px;color:#5d5294;cursor:pointer")} sHover={sx("text-decoration:underline")}>
                  {v.L.subPage.later}
                </H>
                {" "}
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.isSubConfirm ? (
        <>
          <div className="dialog-backdrop" data-tms-subbd="" onClick={v.subConfirmCancel} style={sx("z-index:41;position:fixed;inset:0;height:100dvh;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
            <div className="dialog" role="dialog" onClick={v.stop} style={sx("gap:16px;display:flex;flex-direction:column;flex:none;width:380px;max-width:calc(100vw - 32px);margin:auto;box-sizing:border-box;font-family:'EB Garamond','Iowan Old Style',Georgia,serif")}>
              <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;line-height:1.15")}>
                {v.L.subPage.confHead}
              </div>
              <div style={sx("border:1px solid rgba(28,30,42,.14);border-radius:10px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;background:#fffdf8")}>
                {" "}
                <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:20px;color:#2b241c")}>
                  {v.L.subPage.confPlan}
                </span>
                {" "}
                <span style={sx("font-size:15px;color:#5c5750")}>
                  {v.L.subPage.confPer}
                </span>
                {" "}
              </div>
              <div style={sx("display:flex;flex-direction:column;gap:6px")}>
                {" "}
                <H tag="button" type="button" onClick={v.subConfirmGo} style={sx("font:inherit;width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;padding:10px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease")} sHover={sx("background:var(--color-accent-300)")} sActive={sx("background:var(--color-accent-200)")}>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1.2;text-align:center")}>
                    {v.L.subPage.confCta}
                  </span>
                </H>
                {" "}
                <H tag="button" type="button" onClick={v.subConfirmCancel} style={sx("font:inherit;font-size:15px;background:none;border:0;padding:8px;color:#5d5294;cursor:pointer")} sHover={sx("text-decoration:underline")}>
                  {v.L.subPage.confCancel}
                </H>
                {" "}
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.isSubSoon ? (
        <>
          <div className="dialog-backdrop" data-tms-subbd="" onClick={v.subSoonClose} style={sx("z-index:41;position:fixed;inset:0;height:100dvh;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
            <div className="dialog" role="dialog" onClick={v.stop} style={sx("gap:16px;display:flex;flex-direction:column;flex:none;width:380px;max-width:calc(100vw - 32px);margin:auto;box-sizing:border-box;font-family:'EB Garamond','Iowan Old Style',Georgia,serif")}>
              <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;line-height:1.15")}>
                {v.L.subPage.soonHead}
              </div>
              <p style={sx("margin:0;font-size:16px;line-height:1.45;color:#3a3632;text-wrap:pretty")}>
                {v.L.subPage.soonBody}
              </p>
              {" "}
              <label style={sx("display:flex;align-items:center;gap:10px;font-size:16px;cursor:pointer;padding:4px 0")}>
                <input type="checkbox" checked={v.soonNotify} onChange={v.onSoonNotify} style={sx("width:18px;height:18px;margin:0;flex:none;accent-color:var(--color-accent-400);cursor:pointer")} />
                <span>
                  {v.L.subPage.soonNotify}
                </span>
              </label>
              {" "}
              <H tag="button" type="button" onClick={v.subSoonClose} style={sx("font:inherit;width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;padding:10px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease")} sHover={sx("background:var(--color-accent-300)")} sActive={sx("background:var(--color-accent-200)")}>
                <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1.2;text-align:center")}>
                  {v.L.subPage.soonOk}
                </span>
              </H>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.isSubPay ? (
        <>
          <div className="dialog-backdrop" data-tms-subbd="" style={sx("z-index:40;position:fixed;inset:0;height:100dvh;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
            <div className="dialog" data-tms-subdlg="" role="dialog" aria-label="Paiement" onClick={v.stop} style={sx("gap:14px;display:flex;flex-direction:column;align-items:center;text-align:center;flex:none;width:400px;max-width:calc(100vw - 32px);box-sizing:border-box;font-family:'EB Garamond','Iowan Old Style',Georgia,serif")}>
              {" "}
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5d5294" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              {" "}
              <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;line-height:1.2")}>
                {v.L.subPage.redirHead}
              </div>
              <p style={sx("margin:0;font-size:16px;line-height:1.45;color:#5c5750;text-wrap:pretty")}>
                {v.L.subPage.redirBody}
              </p>
              {" "}
              <H tag="button" type="button" onClick={v.subPayBack} style={sx("font:inherit;font-size:15px;background:none;border:0;padding:8px;color:#5d5294;cursor:pointer")} sHover={sx("text-decoration:underline")}>
                {v.L.cancel}
              </H>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.isAccount ? (
        <>
          <main style={sx("max-width:640px;margin:0 auto;padding:clamp(12px,3vw,28px) clamp(16px,4vw,48px) 0;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311")}>
            {" "}
            <button type="button" className="btn btn-ghost" onClick={v.goHome} style={sx("margin-left:-4px")}>
              {v.L.backHome}
            </button>
            {" "}
            <header style={sx("padding:20px 0 12px;border-bottom:1px solid #141311")}>
              <h1 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-size:clamp(32px,5vw,40px);margin:0;font-weight:400;letter-spacing:-.01em")}>
                {v.L.acct.title}
              </h1>
            </header>
            <div style={sx("height:0;border-top:1px solid #141311;margin:2px 0 40px")} />
            <section style={sx("display:flex;flex-direction:column;gap:22px")}>
              <div style={sx("display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px")}>
                <h2 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:24px;color:#2b241c")}>
                  {v.L.acct.infoHead}
                </h2>
                {v.acView ? (
                  <>
                    <H tag="button" type="button" onClick={v.acEdit} style={sx("background:none;border:0;padding:4px 0;font:inherit;font-size:14px;color:#5d5294;cursor:pointer")} sHover={sx("text-decoration:underline")}>
                      {v.L.acct.edit}
                    </H>
                  </>
                ) : null}
              </div>
              <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));align-items:start;gap:22px 28px")}>
                {" "}
                <label style={sx("display:flex;flex-direction:column;gap:2px")}>
                  <span style={sx("font-size:12px;line-height:18px;height:18px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                    {v.L.acct.first}
                  </span>
                  <H tag="input" type="text" value={v.acFirst} onChange={v.onAcFirst} onFocus={v.acGuard} onMouseDown={v.acGuard} readOnly={v.acView} tabIndex={v.acTab} autoComplete="given-name" style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294;line-height:1.4;width:100%;box-sizing:border-box;padding:8px 2px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;pointer-events:${v.acPe}`)} sFocus={sx("border-bottom-color:#5d5294")} />
                  {v.acErrFirst ? (
                    <>
                      <span style={sx("font-size:13px;color:#9a3b2f;margin-top:4px")}>
                        {v.acErrFirstText}
                      </span>
                    </>
                  ) : null}
                </label>
                {" "}
                <label style={sx("display:flex;flex-direction:column;gap:2px")}>
                  <span style={sx("font-size:12px;line-height:18px;height:18px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                    {v.L.acct.last}
                  </span>
                  <H tag="input" type="text" value={v.acLast} onChange={v.onAcLast} onFocus={v.acGuard} onMouseDown={v.acGuard} readOnly={v.acView} tabIndex={v.acTab} autoComplete="family-name" style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294;line-height:1.4;width:100%;box-sizing:border-box;padding:8px 2px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;pointer-events:${v.acPe}`)} sFocus={sx("border-bottom-color:#5d5294")} />
                </label>
                {" "}
              </div>
              {" "}
              <label style={sx("display:flex;flex-direction:column;gap:2px")}>
                <span style={sx("font-size:12px;line-height:18px;height:18px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                  {v.L.acct.email}
                </span>
                <H tag="input" type="email" value={v.acEmail} onChange={v.onAcEmail} onFocus={v.acGuard} onMouseDown={v.acGuard} readOnly={v.acView} tabIndex={v.acTab} autoComplete="email" style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294;line-height:1.4;width:100%;box-sizing:border-box;padding:8px 2px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;pointer-events:${v.acPe}`)} sFocus={sx("border-bottom-color:#5d5294")} />
                {v.acErrEmail ? (
                  <>
                    <span style={sx("font-size:13px;color:#9a3b2f;margin-top:4px")}>
                      {v.acErrEmailText}
                    </span>
                  </>
                ) : null}
              </label>
              {" "}
              {v.acEditing ? (
                <>
                  {v.acEmailChanged ? (
                    <>
                      <p style={sx("margin:-10px 0 0;font-size:14px;color:#5c5750;text-wrap:pretty")}>
                        {v.L.acct.emailNote}
                      </p>
                    </>
                  ) : null}
                  <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px")}>
                    <H tag="button" type="button" onClick={v.acSave} disabled={v.acSaveOffNo} style={sx("font:inherit;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:10px 26px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 3px 10px rgba(93,82,148,.18);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1), opacity .2s ease")} sHover={sx("background:#5d5294;transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1")}>
                        {v.L.acct.save}
                      </span>
                    </H>
                    <H tag="button" type="button" onClick={v.acReset} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 18px;border-radius:999px;border:0;background:none;color:#5c5750;cursor:pointer")} sHover={sx("color:#141311;background:rgba(28,30,42,.05)")}>
                      {v.L.cancel}
                    </H>
                  </div>
                </>
              ) : null}
            </section>
            <section id="notifications" style={sx("display:flex;flex-direction:column;gap:18px;margin-top:48px;padding-top:28px;border-top:1px solid rgba(28,30,42,.15);scroll-margin-top:24px")}>
              <h2 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:24px;color:#2b241c")}>
                {v.L.acct.ntHead}
              </h2>
              <label style={sx("display:flex;align-items:flex-start;gap:12px;cursor:pointer;padding:4px 0")}>
                <input type="checkbox" checked={v.ntRemOn} onChange={v.onNtRem} style={sx("width:20px;height:20px;margin:2px 0 0;flex:none;accent-color:var(--color-accent-400);cursor:pointer")} />
                <span style={sx("display:flex;flex-direction:column;gap:4px")}>
                  <span style={sx("font-size:17px;color:#141311")}>
                    {v.L.acct.ntRem}
                  </span>
                  <span style={sx("font-size:15px;line-height:1.45;color:#5c5750;text-wrap:pretty")}>
                    {v.L.acct.ntRemDesc}
                  </span>
                </span>
              </label>
              <p style={sx("margin:0;font-size:15px;line-height:1.45;color:#5c5750;font-style:italic;text-wrap:pretty")}>
                {v.L.acct.ntAlways}
              </p>
            </section>
            {v.acHasPw ? (
              <>
                <section style={sx("display:flex;flex-direction:column;gap:18px;margin-top:48px;padding-top:28px;border-top:1px solid rgba(28,30,42,.15)")}>
                  <h2 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:24px;color:#2b241c")}>
                    {v.L.acct.pwHead}
                  </h2>
                  {v.acPwClosed ? (
                    <>
                      <div style={sx("display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px")}>
                        {" "}
                        <span style={sx("font-size:15px;color:#5c5750")}>
                          {v.L.acct.pwLast}
                        </span>
                        {" "}
                        <H tag="button" type="button" onClick={v.acPwOpen} style={sx("background:none;border:0;padding:6px 0;font:inherit;font-size:15px;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                          {v.L.acct.pwChange}
                        </H>
                        {" "}
                      </div>
                    </>
                  ) : null}
                  {v.acPwEditing ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:20px")}>
                        {" "}
                        <label style={sx("display:flex;flex-direction:column;gap:2px;position:relative")}>
                          <span style={sx("font-size:12px;line-height:18px;height:18px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                            {v.L.acct.pwCurrent}
                          </span>
                          <H tag="input" type={v.acPwCurShowType} autoComplete="current-password" value={v.acPwCur} onChange={v.onAcPwCur} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294;line-height:1.4;width:100%;box-sizing:border-box;padding:8px 2px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;padding-right:36px")} sFocus={sx("border-bottom-color:#5d5294")} />
                          <H tag="button" type="button" onClick={v.acPwCurToggle} aria-label={v.acPwCurShowLabel} title={v.acPwCurShowLabel} style={sx("position:absolute;right:-8px;bottom:2px;width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:50%;color:#5c5750;cursor:pointer")} sHover={sx("color:#5d5294;background:#efedf8")}>
                            {v.acPwCurShow ? (
                              <>
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M3 3l18 18" />
                                  <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" />
                                  <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                                </svg>
                              </>
                            ) : null}
                            {v.acPwCurShowNot ? (
                              <>
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              </>
                            ) : null}
                          </H>
                        </label>
                        {" "}
                        <div style={sx("display:flex;flex-direction:column;gap:6px")}>
                          <label style={sx("display:flex;flex-direction:column;gap:2px;position:relative")}>
                            <span style={sx("font-size:12px;line-height:18px;height:18px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis")}>
                              {v.L.acct.pwNew}
                            </span>
                            <H tag="input" type={v.acPwNewShowType} autoComplete="new-password" value={v.acPwNew} onChange={v.onAcPwNew} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294;line-height:1.4;width:100%;box-sizing:border-box;padding:8px 2px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;padding-right:36px")} sFocus={sx("border-bottom-color:#5d5294")} />
                            <H tag="button" type="button" onClick={v.acPwNewToggle} aria-label={v.acPwNewShowLabel} title={v.acPwNewShowLabel} style={sx("position:absolute;right:-8px;bottom:2px;width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:50%;color:#5c5750;cursor:pointer")} sHover={sx("color:#5d5294;background:#efedf8")}>
                              {v.acPwNewShow ? (
                                <>
                                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M3 3l18 18" />
                                    <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" />
                                    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                                  </svg>
                                </>
                              ) : null}
                              {v.acPwNewShowNot ? (
                                <>
                                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                                    <circle cx="12" cy="12" r="3" />
                                  </svg>
                                </>
                              ) : null}
                            </H>
                          </label>
                          <span style={sx(`font-size:13px;color:${v.acPwHintColor}`)}>
                            {v.W.pwMin}
                          </span>
                        </div>
                        {v.acPwErr ? (
                          <>
                            <p style={sx("margin:0;font-size:14px;color:#9a3b2f")}>
                              {v.acPwErrText}
                            </p>
                          </>
                        ) : null}
                        <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px")}>
                          <H tag="button" type="button" onClick={v.acPwSave} disabled={v.acPwSaveOff} style={sx(`font:inherit;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:10px 26px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 3px 10px rgba(93,82,148,.18);cursor:pointer;opacity:${v.acPwSaveOffOp};transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1), opacity .2s ease`)} sHover={sx("background:#5d5294;transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                            <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1")}>
                              {v.L.acct.pwSave}
                            </span>
                          </H>
                          <H tag="button" type="button" onClick={v.acPwCancel} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 18px;border-radius:999px;border:0;background:none;color:#5c5750;cursor:pointer")} sHover={sx("color:#141311;background:rgba(28,30,42,.05)")}>
                            {v.L.cancel}
                          </H>
                        </div>
                        {" "}
                        <span style={sx("font-size:14px;color:#5c5750")}>
                          {v.L.acct.pwForgotPre}
                          <H tag="button" type="button" onClick={v.acPwForgot} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                            {v.L.acct.pwForgotLink}
                          </H>
                        </span>
                        {" "}
                      </div>
                    </>
                  ) : null}
                </section>
              </>
            ) : null}
            <section style={sx("margin-top:48px;padding-top:28px;border-top:1px solid rgba(28,30,42,.15)")}>
              <H tag="button" type="button" onClick={v.askDelAcct} style={sx("font:inherit;font-size:15px;min-height:44px;padding:0 4px;border:0;background:none;color:#9a3b2f;cursor:pointer")} sHover={sx("text-decoration:underline")}>
                {v.L.acct.delLink}
              </H>
            </section>
            {false ? (
              <>
                <section style={sx("margin-top:48px;display:flex;flex-direction:column;gap:18px")}>
                  <h2 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:24px;color:#2b241c")}>
                    {v.L.subPage.acHead}
                  </h2>
                  {v.acSubOff ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                        <span style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294")}>
                          {v.L.subPage.freeName}
                        </span>
                        <span style={sx("font-size:15px;line-height:1.45;color:#5c5750;text-wrap:pretty")}>
                          {v.L.subPage.freeDesc}
                        </span>
                      </div>
                      <div style={sx("display:flex")}>
                        <H tag="button" type="button" onClick={v.acUpgrade} style={sx("font:inherit;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:10px 26px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 3px 10px rgba(93,82,148,.18);cursor:pointer;transition:background .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                          <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1")}>
                            {v.L.subPage.upgrade}
                          </span>
                        </H>
                      </div>
                    </>
                  ) : null}
                  {v.acSubActive ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                        <span style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294")}>
                          {v.L.subPage.payHead}
                        </span>
                        <span style={sx("font-size:15px;line-height:1.45;color:#5c5750;text-wrap:pretty")}>
                          {v.acSubActiveDesc}
                        </span>
                      </div>
                      {" "}
                      <H tag="button" type="button" onClick={v.acUnsub} style={sx("font:inherit;font-size:15px;min-height:44px;padding:0 4px;border:0;background:none;color:#9a3b2f;cursor:pointer;align-self:flex-start")} sHover={sx("text-decoration:underline")}>
                        {v.L.subPage.unsub}
                      </H>
                      {" "}
                    </>
                  ) : null}
                  {" "}
                  {v.acSubAsk ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                        <span style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294")}>
                          {v.L.subPage.payHead}
                        </span>
                        <span style={sx("font-size:15px;line-height:1.45;color:#5c5750;text-wrap:pretty")}>
                          {v.acSubActiveDesc}
                        </span>
                      </div>
                      <p style={sx("margin:0;font-size:16px;line-height:1.5;color:#2b241c;text-wrap:pretty")}>
                        {v.acSubQ}
                      </p>
                      <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px")}>
                        <H tag="button" type="button" onClick={v.acUnsubNo} style={sx("font:inherit;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:10px 26px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 3px 10px rgba(93,82,148,.18);cursor:pointer;transition:background .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                          <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1")}>
                            {v.L.subPage.keep}
                          </span>
                        </H>
                        <H tag="button" type="button" onClick={v.acUnsubYes} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 18px;border-radius:999px;border:0;background:none;color:#9a3b2f;cursor:pointer")} sHover={sx("background:rgba(154,59,47,.06)")}>
                          {v.L.subPage.unsubYes}
                        </H>
                      </div>
                    </>
                  ) : null}
                  {v.acSubCancelled ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                        <span style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:19px;color:#5d5294")}>
                          {v.L.subPage.payHead}
                        </span>
                        <span style={sx("font-size:15px;line-height:1.45;color:#5c5750;text-wrap:pretty")}>
                          {v.acSubEnds}
                        </span>
                      </div>
                      <div style={sx("display:flex")}>
                        <H tag="button" type="button" onClick={v.acResume} style={sx("font:inherit;min-height:46px;display:inline-flex;align-items:center;justify-content:center;padding:10px 26px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 3px 10px rgba(93,82,148,.18);cursor:pointer;transition:background .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                          <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1")}>
                            {v.L.subPage.resume}
                          </span>
                        </H>
                      </div>
                    </>
                  ) : null}
                </section>
              </>
            ) : null}
            <section style={sx("margin-top:48px;padding-top:24px;border-top:1px solid rgba(28,30,42,.15);display:flex")}>
              {" "}
              <H tag="button" type="button" onClick={v.signOut} style={sx("font:inherit;font-size:15px;min-height:44px;padding:0 4px;border:0;background:none;color:#9a3b2f;cursor:pointer")} sHover={sx("text-decoration:underline")}>
                {v.L.menuSignOut}
              </H>
              {" "}
            </section>
          </main>
          <footer style={sx("padding:28px 20px 32px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;font-size:12px")}>
            <a href={v.lgLegal} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.legal}</a>
            <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.terms}</a>
            <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.privacy}</a>
          </footer>
        </>
      ) : null}
      {v.isArchive ? (
        <>
          <main style={sx("max-width:1000px;margin:0 auto;padding:clamp(12px,3vw,28px) clamp(16px,4vw,48px) 0;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311")}>
            {" "}
            <button type="button" className="btn btn-ghost" onClick={v.goHome} style={sx("margin-left:-4px")}>
              {v.L.backHome}
            </button>
            {" "}
            <header style={sx("display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px 24px;padding-bottom:12px;border-bottom:3px double #141311;margin:18px 0 36px")}>
              <h1 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-size:clamp(32px,5vw,40px);margin:0;font-weight:400;letter-spacing:-.01em")}>
                {v.L.library}
              </h1>
              {" "}
              {v.dashFull ? (
                <>
                  <H tag="button" type="button" onClick={v.askNew} style={sx("background:none;border:0;border-bottom:1px solid currentColor;font:inherit;font-style:italic;font-size:17px;color:inherit;cursor:pointer;padding:0 0 1px")} sHover={sx("color:var(--color-accent)")}>
                    <span data-tms-long="">
                      {v.L.beginNew}
                    </span>
                    <span data-tms-short="" style={sx("display:none")}>
                      {v.L.beginNewShort}
                    </span>
                  </H>
                </>
              ) : null}
              {" "}
            </header>
            <div style={sx("display:flex;flex-direction:column;gap:14px;max-width:100%")}>
              {(v.libItems || []).map((c, __i0) => (
                <Fragment key={__i0}>
                  {c.isSeries ? (
                    <>
                      <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("position:relative;background:#fffdf8;border:1px solid #d9d2c5;box-shadow:4px 4px 0 -1px #fffdf8, 4px 4px 0 #ded7c9, 8px 8px 0 -1px #fffdf8, 8px 8px 0 #e6e0d4;padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px;cursor:pointer;transition:border-color .15s, box-shadow .15s, background .15s")} sHover={sx("border-color:#141311;box-shadow:4px 4px 0 -1px #fffdf8, 4px 4px 0 #141311, 8px 8px 0 -1px #fffdf8, 8px 8px 0 #141311;background:#fffefd")}>
                        <div style={sx("font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--color-accent)")}>
                          {c.seriesTag}
                        </div>
                        <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap")}>
                          {c.title}
                        </div>
                        <div style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                          {c.sub}
                        </div>
                        <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                          {" "}
                          <span style={sx("font-size:14px;color:#3a3632;font-style:italic")}>
                            {c.clock}
                          </span>
                          {" "}
                          <span aria-hidden="true" style={sx(`font-size:15px;font-style:italic;color:var(--color-accent);opacity:${c.ctaOpacity};transition:opacity .16s ease`)}>
                            {c.cta}
                          </span>
                          {" "}
                        </div>
                      </H>
                    </>
                  ) : null}
                  {c.notSeries ? (
                    <>
                      <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("background:#fffdf8;border:1px solid #d9d2c5;box-shadow:0 1px 0 #e6e0d4;padding:18px 22px 15px;display:flex;flex-direction:column;gap:6px;cursor:pointer;transition:border-color .15s, box-shadow .15s, background .15s")} sHover={sx("border-color:#141311;box-shadow:1px 3px 8px -2px rgba(63,52,36,.16);background:#fffefd")}>
                        <div style={sx("display:flex;align-items:flex-start;gap:8px")}>
                          <div data-tms-ctitle="" style={sx("font-size:21px;line-height:1.25;text-wrap:wrap;flex:1;min-width:0")}>
                            {c.title}
                          </div>
                          <H tag="button" type="button" onClick={c.share} onKeyDown={c.shareKey} aria-label={v.L.shareCta} title={v.L.shareCta} style={sx(`flex:none;display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:2px;margin:2px -4px 0 0;font:inherit;font-size:14px;line-height:1;color:#5c5750;cursor:pointer;opacity:${c.ctaOpacity};transition:opacity .16s ease`)} sHover={sx("color:#141311")}>
                            <svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                              <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                            </svg>
                            {v.L.shareShort}
                          </H>
                        </div>
                        <div style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                          {c.sub}
                        </div>
                        <div style={sx("display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:6px;padding-top:11px;border-top:1px solid #ece6da")}>
                          {" "}
                          <span style={sx("font-size:14px;color:#3a3632;font-style:italic")}>
                            {c.clock}
                          </span>
                          {" "}
                          <span aria-hidden="true" style={sx(`font-size:15px;font-style:italic;color:var(--color-accent);opacity:${c.ctaOpacity};transition:opacity .16s ease`)}>
                            {c.cta}
                          </span>
                          {" "}
                        </div>
                      </H>
                    </>
                  ) : null}
                </Fragment>
              ))}
            </div>
          </main>
          <footer style={sx("padding:28px 20px 32px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;font-size:12px")}>
            <a href={v.lgLegal} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.legal}</a>
            <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.terms}</a>
            <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.privacy}</a>
          </footer>
        </>
      ) : null}
      {v.isSeriesView ? (
        <>
          <main style={sx("max-width:1000px;margin:0 auto;padding:clamp(12px,3vw,28px) clamp(16px,4vw,48px) 0;font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311")}>
            {" "}
            <button type="button" className="btn btn-ghost" onClick={v.goArchive} style={sx("margin-left:-4px")}>
              {v.L.backLibrary}
            </button>
            {" "}
            <header style={sx("padding-bottom:12px;border-bottom:3px double #141311;margin:18px 0 10px")}>
              <div style={sx("font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:var(--color-accent);margin-bottom:8px")}>
                {v.L.seriesTag}
              </div>
              <div style={sx("display:flex;align-items:flex-start;gap:10px")}>
                <h1 style={sx("font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-size:clamp(32px,5vw,40px);margin:0;font-weight:400;letter-spacing:-.01em")}>
                  {v.seriesTitle}
                </h1>
              </div>
            </header>
            <div style={sx("display:flex;flex-direction:column;gap:14px;margin-top:30px")}>
              {(v.seriesVols || []).map((c, __i0) => (
                <Fragment key={__i0}>
                  <H tag="div" role="button" tabIndex="0" onClick={c.open} onKeyDown={c.key} onMouseEnter={c.hover} onMouseLeave={c.unhover} onFocus={c.hover} onBlur={c.unhover} style={sx("display:flex;align-items:baseline;gap:18px;background:#fffdf8;border:1px solid #d9d2c5;box-shadow:0 1px 0 #e6e0d4;padding:16px 22px 14px;cursor:pointer;transition:border-color .15s, box-shadow .15s, background .15s")} sHover={sx("border-color:#141311;box-shadow:1px 3px 8px -2px rgba(63,52,36,.16);background:#fffefd")}>
                    <div style={sx("flex:none;white-space:nowrap;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5c5750")}>
                      {c.volLabel}
                    </div>
                    <div style={sx("flex:1;min-width:0;display:flex;flex-direction:column;gap:4px")}>
                      <div data-tms-ctitle="" style={sx("font-size:20px;line-height:1.25;text-wrap:wrap")}>
                        {c.title}
                      </div>
                      <div style={sx("font-size:14px;font-style:italic;color:#3a3632")}>
                        {c.sub}
                      </div>
                    </div>
                    <div style={sx("flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px")}>
                      {" "}
                      <span style={sx("font-size:13px;color:#3a3632;font-style:italic")}>
                        {c.clock}
                      </span>
                      {" "}
                      <span aria-hidden="true" style={sx(`font-size:14px;font-style:italic;color:var(--color-accent);opacity:${c.ctaOpacity};transition:opacity .16s ease`)}>
                        {c.cta}
                      </span>
                      {" "}
                    </div>
                  </H>
                </Fragment>
              ))}
              {" "}
              {v.seriesCanContinue ? (
                <>
                  {" "}
                  <H tag="button" type="button" onClick={v.startSeriesNext} style={sx("display:flex;align-items:center;justify-content:center;gap:12px;width:100%;font:inherit;color:#5c5750;background:none;border:1px dashed #a89b81;padding:13px 22px;cursor:pointer;transition:border-color .15s, color .15s, background .15s")} sHover={sx("border-color:var(--color-accent);color:var(--color-accent);background:#fffdf8")}>
                    {" "}
                    <span aria-hidden="true" style={sx("flex:none;font-size:19px;line-height:1;color:var(--color-accent)")}>
                      +
                    </span>
                    {" "}
                    <span style={sx("font-size:17px;line-height:1.25;font-style:italic")}>
                      {v.seriesNextCta}
                    </span>
                    {" "}
                  </H>
                  {" "}
                </>
              ) : null}
              {" "}
            </div>
          </main>
        </>
      ) : null}
      {v.isJoin ? (
        <>
          <div style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;color:#141311")}>
            {v.joinVisitor ? (
              <>
                <div style={sx("max-width:1000px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px clamp(16px,4vw,40px);border-bottom:1px solid rgba(28,30,42,.12)")}>
                  {" "}
                  <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;color:#2b241c")}>
                    Twist My{" "}
                    <span style={sx("font-style:italic")}>
                      Story
                    </span>
                  </span>
                  {" "}
                  <div style={sx("display:flex;align-items:center;gap:14px;font-size:14px")}>
                    {" "}
                    <button type="button" className="btn btn-ghost" onClick={v.toggleLang} title={v.L.switchLang} style={sx("font-size:13px;letter-spacing:.08em;padding:6px 10px")}>
                      {v.langLabel}
                    </button>
                    {" "}
                    <H tag="button" type="button" onClick={v.joinLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline;text-decoration:none")} sHover={sx("color:#796cbf")}>
                      {v.W.login}
                    </H>
                    {" "}
                  </div>
                </div>
              </>
            ) : null}
            <div style={sx("max-width:1000px;margin:0 auto;box-sizing:border-box;padding:10px clamp(8px,3vw,32px) 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px")}>
              {" "}
              <H tag="button" type="button" onClick={v.joinBack} style={sx("font:inherit;font-size:15px;min-height:44px;display:inline-flex;align-items:center;gap:6px;padding:0 10px 0 4px;background:none;border:0;border-radius:999px;color:#5d5294;cursor:pointer")} sHover={sx("background:#efedf8")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                {v.W.back}
              </H>
              {" "}
              {v.joinShowModes ? (
                <>
                  <div style={sx("display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;font-size:12px;color:#6d7180")}>
                    {" "}
                    <span>
                      {v.L.joinPreviewLbl}
                    </span>
                    {" "}
                    <div className="seg">
                      {(v.joinModes || []).map((m, __i0) => (
                        <Fragment key={__i0}>
                          <label className="seg-opt" style={sx("position:relative;border-radius:7px")}>
                            <input type="radio" name="tms-join" checked={m.checked} onChange={m.pick} />
                            {m.label}
                          </label>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
            <main style={sx("max-width:680px;margin:0 auto;box-sizing:border-box;padding:clamp(28px,6vw,56px) clamp(16px,5vw,40px) 72px;display:flex;flex-direction:column;align-items:center;text-align:center")}>
              {" "}
              {v.joinOpen ? (
                <>
                  {" "}
                  {v.joinVisitor ? (
                    <>
                      {" "}
                      <span style={sx("font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#5d5294")}>
                        {v.W.kicker}
                      </span>
                      {" "}
                      <p style={sx("margin:14px 0 0;font-family:'IM Fell English',Georgia,serif;font-size:clamp(44px,10vw,68px);line-height:1;color:#2b241c")}>
                        Twist My{" "}
                        <span style={sx("font-style:italic")}>
                          Story
                        </span>
                      </p>
                      <p style={sx("margin:14px 0 0;font-size:clamp(17px,2.6vw,20px);font-style:italic;color:#3a3632;text-wrap:balance")}>
                        {v.L.tagline}
                      </p>
                      {" "}
                      <span style={sx("width:44px;height:1px;background:#5d5294;margin:clamp(36px,7vw,52px) 0")} />
                      {" "}
                    </>
                  ) : null}
                  {" "}
                  <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;line-height:1.08;color:#2b241c;text-wrap:balance;font-size:clamp(30px,6vw,42px)")}>
                    {v.joinHeading}
                  </h1>
                  {v.joinHasExcerpt ? (
                    <>
                      <article style={sx("align-self:stretch;margin-top:clamp(32px,6vw,44px);padding:clamp(28px,5vw,44px) clamp(22px,5vw,48px) clamp(26px,4vw,36px);background:#fffdf8;border:1px solid rgba(28,30,42,.1);border-radius:14px;box-shadow:0 10px 30px rgba(43,36,28,.07);text-align:left")}>
                        <div style={sx("font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#7c8093;text-align:center")}>
                          {v.joinExcerptLbl}
                        </div>
                        {v.joinHasTitle ? (
                          <>
                            <h2 style={sx("margin:18px 0 0;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:clamp(28px,5.4vw,38px);line-height:1.1;color:#2b241c;text-align:center;text-wrap:balance")}>
                              {v.joinStoryTitle}
                            </h2>
                          </>
                        ) : null}
                        <div style={sx("margin:26px 0 24px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px")}>
                          {" "}
                          <span style={sx("font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#6d7180")}>
                            {v.joinChapterNum}
                          </span>
                          {" "}
                          {v.joinHasChapter ? (
                            <>
                              <span style={sx("font-family:'IM Fell English',Georgia,serif;font-style:italic;font-size:19px;line-height:1.25;color:#3a3632;text-wrap:balance")}>
                                {v.joinChapter}
                              </span>
                            </>
                          ) : null}
                          {" "}
                          <span style={sx("width:44px;height:1px;margin-top:6px;background:#5d5294")} />
                          {" "}
                        </div>
                        <p style={sx(`margin:0;font-size:17px;line-height:1.72;text-indent:1.6em;text-align:justify;hyphens:auto;text-wrap:pretty;white-space:pre-line;color:${v.joinInk};max-height:${v.joinExMax};overflow:hidden;-webkit-mask-image:${v.joinExMask};mask-image:${v.joinExMask}`)}>
                          {v.joinExcerpt}
                        </p>
                        <div style={sx("margin-top:22px;display:flex;align-items:center;gap:14px")}>
                          {" "}
                          <span style={sx("flex:1;height:1px;background:linear-gradient(to right,transparent,rgba(28,30,42,.2))")} />
                          {" "}
                          <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:19px;font-style:italic;color:#5d5294;text-align:center")}>
                            {v.joinYourTurn}
                          </span>
                          {" "}
                          <span style={sx("flex:1;height:1px;background:linear-gradient(to left,transparent,rgba(28,30,42,.2))")} />
                          {" "}
                        </div>
                        <div style={sx("margin-top:18px;display:flex;justify-content:center")}>
                          <H tag="button" type="button" onClick={v.joinAccept} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                            <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                              <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                            </svg>
                            <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                              {v.joinCta}
                            </span>
                          </H>
                        </div>
                      </article>
                    </>
                  ) : null}
                  <section style={sx("align-self:stretch;margin-top:clamp(36px,7vw,52px);display:flex;flex-direction:column;align-items:center;gap:18px")}>
                    {" "}
                    <span style={sx("font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750")}>
                      {v.L.joinHowTitle}
                    </span>
                    {" "}
                    <p style={sx("margin:0;max-width:30em;text-align:center;font-family:'IM Fell English',Georgia,serif;font-size:20px;line-height:1.45;color:#2b241c;text-wrap:pretty")}>
                      {v.joinHowText}
                    </p>
                  </section>
                  <section style={sx("align-self:stretch;margin-top:clamp(40px,8vw,56px);text-align:left")}>
                    <div style={sx("display:flex;align-items:center;gap:16px")}>
                      {" "}
                      <span style={sx("flex:1;height:1px;background:linear-gradient(to right,transparent,rgba(28,30,42,.25))")} />
                      {" "}
                      <span style={sx("font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#5c5750;text-align:center")}>
                        {v.W.exLabel}
                      </span>
                      {" "}
                      <span style={sx("flex:1;height:1px;background:linear-gradient(to left,transparent,rgba(28,30,42,.25))")} />
                      {" "}
                    </div>
                    <h2 style={sx("margin:28px 0 12px;font-family:var(--font-heading);font-weight:500;font-size:clamp(26px,5vw,34px);letter-spacing:-.01em;color:#2b241c")}>
                      {v.W.exTitle}
                    </h2>
                    <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;font-size:13px;color:#5b5f6d")}>
                      {" "}
                      <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                        <span style={sx("width:9px;height:9px;border-radius:50%;background:oklch(0.480 0.153 275)")} />
                        {v.L.joinExA}
                      </span>
                      {" "}
                      <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                        <span style={sx("width:9px;height:9px;border-radius:50%;background:oklch(0.600 0.160 245)")} />
                        {v.L.joinExB}
                      </span>
                      {" "}
                      <span>
                        {v.W.perWeek}
                      </span>
                      {" "}
                    </div>
                    <article style={sx("display:grid;grid-template-columns:clamp(0px,12vw,72px) minmax(0,1fr);gap:0 clamp(12px,4vw,40px);align-items:baseline")}>
                      <div style={sx("grid-column:2;margin:30px 0 20px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px")}>
                        {" "}
                        <span style={sx("font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6d7180")}>
                          {v.W.chapter}
                        </span>
                        {" "}
                        <span style={sx("font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;letter-spacing:0;color:#2b241c")}>
                          {v.W.chTitle}
                        </span>
                        {" "}
                        <span style={sx("width:44px;height:1px;margin-top:4px;background:#5d5294")} />
                        {" "}
                      </div>
                      <div style={sx("display:grid;grid-template-columns:subgrid;grid-column:1 / -1")}>
                        <span style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {v.W.d1}
                        </span>
                        <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.480 0.153 275)")}>
                          {v.W.p1}
                        </p>
                      </div>
                      <div style={sx("display:grid;grid-template-columns:subgrid;grid-column:1 / -1")}>
                        <span style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {v.W.d2}
                        </span>
                        <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.600 0.160 245)")}>
                          {v.W.p2}
                        </p>
                      </div>
                      <div style={sx("display:grid;grid-template-columns:subgrid;grid-column:1 / -1")}>
                        <span style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {v.W.d3}
                        </span>
                        <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.480 0.153 275)")}>
                          {v.W.p3}
                        </p>
                      </div>
                    </article>
                    <div aria-hidden="true" style={sx("margin:28px 0 0;display:flex;flex-direction:column;gap:10px;pointer-events:none;user-select:none")}>
                      <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5d5294")}>
                        <span style={sx("width:28px;height:0;border-top:1px solid #5d5294;flex:none")} />
                        {v.L.joinExKicker}
                      </div>
                      <div style={sx("position:relative;margin-left:calc(clamp(0px,12vw,72px) + clamp(12px,4vw,40px))")}>
                        {" "}
                        <span data-tms-rail="" style={sx("position:absolute;top:2px;bottom:0;left:-14px;width:1px;background:linear-gradient(to bottom, #5d5294, transparent)")} />
                        {" "}
                        <p style={sx("margin:0;min-height:76px;text-indent:1.6em;font-family:var(--font-body);font-style:italic;font-size:17px;line-height:1.58;color:var(--color-neutral-600)")}>
                          {v.L.joinExPh}
                        </p>
                      </div>
                      <div style={sx("display:flex;justify-content:flex-end")}>
                        <span className="btn btn-primary">
                          {v.L.commit}
                        </span>
                      </div>
                    </div>
                    {" "}
                    <span style={sx("display:block;margin-top:32px;height:1px;background:linear-gradient(to right,transparent,rgba(28,30,42,.25) 20%,rgba(28,30,42,.25) 80%,transparent)")} />
                    {" "}
                  </section>
                  <div style={sx("margin-top:clamp(36px,7vw,48px);display:flex;flex-direction:column;align-items:center;gap:12px")}>
                    <p style={sx("margin:0 0 6px;font-family:'IM Fell English',Georgia,serif;font-size:clamp(26px,5vw,32px);line-height:1.15;color:#2b241c;text-wrap:balance")}>
                      {v.joinReadyText}
                    </p>
                    {" "}
                    <H tag="button" type="button" onClick={v.joinAccept} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                      <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                        <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                      </svg>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                        {v.joinCta}
                      </span>
                    </H>
                    {" "}
                    <H tag="button" type="button" onClick={v.joinDecline} style={sx("background:none;border:0;padding:6px 8px;font:inherit;font-size:14px;color:#6d7180;cursor:pointer")} sHover={sx("color:#141311;text-decoration:underline")}>
                      {v.L.joinNoThanks}
                    </H>
                    {" "}
                  </div>
                </>
              ) : null}
              {v.joinSignup ? (
                <>
                  <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;line-height:1.08;color:#2b241c;text-wrap:balance;font-size:clamp(32px,6.5vw,44px)")}>
                    {v.L.signupTitle}
                  </h1>
                  {v.joinHasTitle ? (
                    <>
                      <div style={sx("margin-top:14px")}>
                        <div style={sx("display:flex;align-items:center;justify-content:center;gap:14px")}>
                          <span style={sx("width:28px;height:0;border-top:1px solid rgba(28,30,42,.3);flex:none")} />
                          <span style={sx("font-size:16px;font-style:italic;color:#3a3632")}>
                            {v.joinStoryTitle}
                          </span>
                          <span style={sx("width:28px;height:0;border-top:1px solid rgba(28,30,42,.3);flex:none")} />
                        </div>
                      </div>
                    </>
                  ) : null}
                  <div style={sx("width:260px;max-width:100%;display:flex;flex-direction:column;gap:8px;margin-top:clamp(8px,2.4vh,26px)")}>
                    {" "}
                    <H tag="input" type="text" autoComplete="given-name" value={v.joinName} onChange={v.onJoinName} placeholder={v.W.phFirst} aria-label={v.W.phFirst} style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid ${v.jFirstLine};border-radius:0;background:none;outline:none`)} sFocus={sx("border-bottom-color:#5d5294")} />
                    {v.jErrFirst ? (
                      <>
                        <span style={sx("font-size:13px;color:#9a3b2f;margin-top:-4px")}>
                          {v.jErrFirstText}
                        </span>
                      </>
                    ) : null}
                    {" "}
                    <H tag="input" type="email" autoComplete="email" value={v.joinEmail} onChange={v.onJoinEmail} placeholder={v.W.phEmail} aria-label={v.W.phEmail} style={sx(`font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid ${v.jEmailLine};border-radius:0;background:none;outline:none`)} sFocus={sx("border-bottom-color:#5d5294")} />
                    {v.jErrEmail ? (
                      <>
                        <span style={sx("font-size:13px;color:#9a3b2f;margin-top:-4px")}>
                          {v.jErrEmailText}
                        </span>
                      </>
                    ) : null}
                    {" "}
                    <div style={sx("position:relative")}>
                      <H tag="input" type={v.jPwType} value={v.joinPw} onChange={v.onJoinPw} autoComplete="new-password" placeholder={v.W.phPassword} aria-label={v.W.phPassword} style={sx("font-family:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-style:italic;font-size:20px;color:#5d5294;line-height:1.4;text-align:center;width:100%;box-sizing:border-box;padding:10px 4px;border:0;border-bottom:1px solid rgba(28,30,42,.3);border-radius:0;background:none;outline:none;padding-left:36px;padding-right:36px")} sFocus={sx("border-bottom-color:#5d5294")} />
                      <H tag="button" type="button" onClick={v.jPwToggle} aria-label={v.jPwLabel} title={v.jPwLabel} style={sx("position:absolute;right:-6px;top:50%;transform:translateY(-50%);width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:50%;color:#5c5750;cursor:pointer")} sHover={sx("color:#5d5294;background:#efedf8")}>
                        {v.jPwShow ? (
                          <>
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 3l18 18" />
                              <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" />
                              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                            </svg>
                          </>
                        ) : null}
                        {v.jPwHide ? (
                          <>
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </>
                        ) : null}
                      </H>
                    </div>
                    {" "}
                    <span style={sx(`font-size:13px;color:${v.jPwHint};margin-top:-4px`)}>
                      {v.W.pwMin}
                    </span>
                    {" "}
                  </div>
                  <div style={sx("margin-top:clamp(8px,2vh,22px)")}>
                    <H tag="button" type="button" onClick={v.joinFinish} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                      <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                        <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                      </svg>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                        {v.L.joinSignupCta}
                      </span>
                    </H>
                  </div>
                  {v.socialOn ? (
                  <div style={sx("display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:8px")}>
                    <H tag="button" type="button" onClick={v.joinSocial} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(28,30,42,.22);background:#fffdf8;color:#141311;cursor:pointer")} sHover={sx("border-color:#5d5294")}>
                      {v.W.google}
                    </H>
                    <H tag="button" type="button" onClick={v.joinSocial} style={sx("font:inherit;font-size:15px;min-height:46px;padding:0 22px;border-radius:999px;border:1px solid rgba(28,30,42,.22);background:#fffdf8;color:#141311;cursor:pointer")} sHover={sx("border-color:#5d5294")}>
                      {v.W.apple}
                    </H>
                  </div>
                  ) : null}
                  {" "}
                  <span style={sx("margin-top:clamp(4px,1.4vh,16px);font-size:14px;color:#5c5750")}>
                    {v.W.have}{" "}·{" "}
                    <H tag="button" type="button" onClick={v.joinLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:#5d5294;cursor:pointer;text-decoration:underline")} sHover={sx("color:#796cbf")}>
                      {v.W.login}
                    </H>
                  </span>
                  {" "}
                  <span style={sx("margin-top:8px;font-size:12px;color:#6d7180")}>
                    {v.W.agree}{" "}
                    <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                      {v.W.terms}
                    </a>
                    {" "}{v.W.agreeAnd}{" "}
                    <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#5c5750")}>
                      {v.W.privacyPolicy}
                    </a>
                    .
                  </span>
                  {" "}
                </>
              ) : null}
              {" "}
              {v.joinTaken ? (
                <>
                  {" "}
                  {v.joinVisitor ? (
                    <>
                      {" "}
                      <span style={sx("font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#5d5294")}>
                        {v.W.kicker}
                      </span>
                      {" "}
                      <p style={sx("margin:14px 0 0;font-family:'IM Fell English',Georgia,serif;font-size:clamp(44px,10vw,68px);line-height:1;color:#2b241c")}>
                        Twist My{" "}
                        <span style={sx("font-style:italic")}>
                          Story
                        </span>
                      </p>
                      <p style={sx("margin:14px 0 0;font-size:clamp(17px,2.6vw,20px);font-style:italic;color:#3a3632;text-wrap:balance")}>
                        {v.L.tagline}
                      </p>
                      {" "}
                      <span style={sx("width:44px;height:1px;background:#5d5294;margin:clamp(36px,7vw,52px) 0")} />
                      {" "}
                    </>
                  ) : null}
                  {" "}
                  <h1 style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-weight:400;line-height:1.08;color:#2b241c;text-wrap:balance;font-size:clamp(30px,6vw,40px)")}>
                    {v.L.joinTakenTitle}
                  </h1>
                  <p style={sx("margin:14px 0 0;font-size:17px;font-style:italic;line-height:1.6;color:#3a3632;text-wrap:pretty;max-width:460px")}>
                    {v.joinTakenBody}
                  </p>
                  <section style={sx("align-self:stretch;margin-top:clamp(36px,7vw,52px);display:flex;flex-direction:column;align-items:center;gap:18px")}>
                    {" "}
                    <span style={sx("font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#5c5750")}>
                      {v.L.joinHowTitle}
                    </span>
                    {" "}
                    <p style={sx("margin:0;max-width:30em;text-align:center;font-family:'IM Fell English',Georgia,serif;font-size:20px;line-height:1.45;color:#2b241c;text-wrap:pretty")}>
                      {v.L.joinHowGeneric}
                    </p>
                  </section>
                  <section style={sx("align-self:stretch;margin-top:clamp(40px,8vw,56px);text-align:left")}>
                    <div style={sx("display:flex;align-items:center;gap:16px")}>
                      {" "}
                      <span style={sx("flex:1;height:1px;background:linear-gradient(to right,transparent,rgba(28,30,42,.25))")} />
                      {" "}
                      <span style={sx("font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:#5c5750;text-align:center")}>
                        {v.W.exLabel}
                      </span>
                      {" "}
                      <span style={sx("flex:1;height:1px;background:linear-gradient(to left,transparent,rgba(28,30,42,.25))")} />
                      {" "}
                    </div>
                    <h2 style={sx("margin:28px 0 12px;font-family:var(--font-heading);font-weight:500;font-size:clamp(26px,5vw,34px);letter-spacing:-.01em;color:#2b241c")}>
                      {v.W.exTitle}
                    </h2>
                    <div style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;font-size:13px;color:#5b5f6d")}>
                      {" "}
                      <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                        <span style={sx("width:9px;height:9px;border-radius:50%;background:oklch(0.480 0.153 275)")} />
                        {v.L.joinExA}
                      </span>
                      {" "}
                      <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                        <span style={sx("width:9px;height:9px;border-radius:50%;background:oklch(0.600 0.160 245)")} />
                        {v.L.joinExB}
                      </span>
                      {" "}
                      <span>
                        {v.W.perWeek}
                      </span>
                      {" "}
                    </div>
                    <article style={sx("display:grid;grid-template-columns:clamp(0px,12vw,72px) minmax(0,1fr);gap:0 clamp(12px,4vw,40px);align-items:baseline")}>
                      <div style={sx("grid-column:2;margin:30px 0 20px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px")}>
                        {" "}
                        <span style={sx("font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6d7180")}>
                          {v.W.chapter}
                        </span>
                        {" "}
                        <span style={sx("font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;letter-spacing:0;color:#2b241c")}>
                          {v.W.chTitle}
                        </span>
                        {" "}
                        <span style={sx("width:44px;height:1px;margin-top:4px;background:#5d5294")} />
                        {" "}
                      </div>
                      <div style={sx("display:grid;grid-template-columns:subgrid;grid-column:1 / -1")}>
                        <span style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {v.W.d1}
                        </span>
                        <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.480 0.153 275)")}>
                          {v.W.p1}
                        </p>
                      </div>
                      <div style={sx("display:grid;grid-template-columns:subgrid;grid-column:1 / -1")}>
                        <span style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {v.W.d2}
                        </span>
                        <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.600 0.160 245)")}>
                          {v.W.p2}
                        </p>
                      </div>
                      <div style={sx("display:grid;grid-template-columns:subgrid;grid-column:1 / -1")}>
                        <span style={sx("grid-column:1;font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:#7c8093;padding-top:5px;white-space:nowrap")}>
                          {v.W.d3}
                        </span>
                        <p style={sx("grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:1.6em;text-align:justify;hyphens:auto;color:oklch(0.480 0.153 275)")}>
                          {v.W.p3}
                        </p>
                      </div>
                    </article>
                    <div aria-hidden="true" style={sx("margin:28px 0 0;display:flex;flex-direction:column;gap:10px;pointer-events:none;user-select:none")}>
                      <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5d5294")}>
                        <span style={sx("width:28px;height:0;border-top:1px solid #5d5294;flex:none")} />
                        {v.L.joinExKicker}
                      </div>
                      <div style={sx("position:relative;margin-left:calc(clamp(0px,12vw,72px) + clamp(12px,4vw,40px))")}>
                        {" "}
                        <span data-tms-rail="" style={sx("position:absolute;top:2px;bottom:0;left:-14px;width:1px;background:linear-gradient(to bottom, #5d5294, transparent)")} />
                        {" "}
                        <p style={sx("margin:0;min-height:76px;text-indent:1.6em;font-family:var(--font-body);font-style:italic;font-size:17px;line-height:1.58;color:var(--color-neutral-600)")}>
                          {v.L.joinExPh}
                        </p>
                      </div>
                      <div style={sx("display:flex;justify-content:flex-end")}>
                        <span className="btn btn-primary">
                          {v.L.commit}
                        </span>
                      </div>
                    </div>
                    {" "}
                    <span style={sx("display:block;margin-top:32px;height:1px;background:linear-gradient(to right,transparent,rgba(28,30,42,.25) 20%,rgba(28,30,42,.25) 80%,transparent)")} />
                    {" "}
                  </section>
                  <div style={sx("margin-top:clamp(36px,7vw,48px);display:flex;flex-direction:column;align-items:center;gap:12px")}>
                    <p style={sx("margin:0 0 6px;font-family:'IM Fell English',Georgia,serif;font-size:clamp(26px,5vw,32px);line-height:1.15;color:#2b241c;text-wrap:balance")}>
                      {v.W.closeQ}
                    </p>
                    <H tag="button" type="button" onClick={v.joinStartOwn} style={sx("font:inherit;min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 30px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:#423a6a;transform:none")}>
                      <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                        <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                      </svg>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:21px;line-height:1")}>
                        {v.L.joinTakenCta}
                      </span>
                    </H>
                    <p style={sx("margin:2px 0 0;font-size:15px;color:#5c5750")}>
                      {v.W.closeWith}
                    </p>
                  </div>
                </>
              ) : null}
            </main>
          </div>
        </>
      ) : null}
      {v.isRead ? (
        <>
          <main style={sx("max-width:720px;margin:0 auto;padding:clamp(12px,3vw,28px) clamp(16px,4vw,48px) 72px")}>
            {v.readIsAuthor ? (
            <div style={sx("display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px")}>
              {" "}
              <button type="button" className="btn btn-ghost" onClick={v.readBack} style={sx("margin-left:-4px")}>
                {v.L.readBack}
              </button>
              {" "}
            </div>
            ) : null}
            <header style={sx("margin:40px 0 8px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px")}>
              {v.readInSeries ? (
                <>
                  <div style={sx("font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--color-accent)")}>
                    {v.readSeriesKicker}
                  </div>
                </>
              ) : null}
              <h1 style={sx("margin:0;font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-weight:400;font-size:clamp(36px,6vw,54px);line-height:1.05;letter-spacing:0;text-wrap:wrap")} data-tms-stitle="">
                {v.readTitle}
              </h1>
              <div style={sx("display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:8px 18px;font-size:14px;color:var(--color-neutral-300)")}>
                {" "}
                <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                  <span style={sx(`width:9px;height:9px;border-radius:50%;background:${v.readColorA}`)} />
                  {v.readNameA}
                </span>
                {" "}
                <span style={sx("display:inline-flex;align-items:center;gap:8px")}>
                  <span style={sx(`width:9px;height:9px;border-radius:50%;background:${v.readColorB}`)} />
                  {v.readNameB}
                </span>
                {" "}
                <span>
                  {v.readMeta}
                </span>
                {" "}
              </div>
            </header>
            <article data-tms-story="" style={sx("display:flex;flex-direction:column;width:var(--measure);max-width:100%;margin:0 auto;--gutter:calc(72px + clamp(20px,5vw,56px));--measure:min(664px, calc(min(800px, 100vw) - 2*clamp(16px,4vw,48px) - var(--gutter) - 36px))")}>
              {(v.readBlocks || []).map((b, __i0) => (
                <Fragment key={__i0}>
                  {b.isHeading ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;margin:38px 0 22px")}>
                        {" "}
                        {b.smallNum ? (
                          <>
                            <span style={sx("font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--color-neutral-500)")}>
                              {b.num}
                            </span>
                          </>
                        ) : null}
                        {" "}
                        {b.bigNum ? (
                          <>
                            <span style={sx("font-family:var(--font-heading);font-weight:500;font-size:22px;line-height:1.25")}>
                              {b.num}
                            </span>
                          </>
                        ) : null}
                        {" "}
                        {b.hasTitle ? (
                          <>
                            <span style={sx("font-family:var(--font-heading);font-weight:500;font-size:22px;line-height:1.25")}>
                              {b.title}
                            </span>
                          </>
                        ) : null}
                        {" "}
                        <span style={sx("width:44px;height:1px;margin-top:4px;background:var(--color-accent)")} />
                        {" "}
                      </div>
                    </>
                  ) : null}
                  {b.isText ? (
                    <>
                      <p style={sx(`margin:${b.gap} 0 0;font-size:17px;line-height:1.58;text-indent:${b.indent};color:${b.color};text-align:justify;hyphens:auto`)}>
                        {b.rich}
                      </p>
                    </>
                  ) : null}
                </Fragment>
              ))}
              {v.readEnded ? (
                <>
                  <div style={sx("margin:44px 0 0;text-align:center;font-family:var(--font-heading);font-size:20px;letter-spacing:.06em;color:var(--color-neutral-300)")}>
                    {v.L.readTheEnd}
                  </div>
                </>
              ) : null}
              {v.readOngoing ? (
                <>
                  <div style={sx("margin:44px 0 0;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center")}>
                    <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:24px;font-style:italic;color:var(--color-accent)")}>
                      {v.L.readToBeCont}
                    </div>
                    <p style={sx("margin:0;max-width:34ch;font-size:14px;line-height:1.5;color:var(--color-neutral-400);text-wrap:pretty")}>
                      {v.readOngoingText}
                    </p>
                  </div>
                </>
              ) : null}
            </article>
            {v.readHasVols ? (
              <>
                <nav style={sx("margin:52px auto 0;max-width:min(664px, calc(min(800px, 100vw) - 2*clamp(16px,4vw,48px) - 72px - clamp(20px,5vw,56px) - 36px));display:flex;flex-direction:column;gap:10px")}>
                  <div style={sx("font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-neutral-500)")}>
                    {v.readSeriesHead}
                  </div>
                  {" "}
                  {(v.readVols || []).map((v, __i0) => (
                    <Fragment key={__i0}>
                      {" "}
                      <H tag="button" type="button" onClick={v.open} disabled={v.current} style={sx(`display:flex;align-items:baseline;gap:14px;padding:12px 0;border:0;border-top:1px solid var(--color-divider);background:none;font:inherit;text-align:left;color:${v.color};cursor:pointer`)} sHover={sx("color:var(--color-accent-300)")}>
                        <span style={sx("flex:none;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--color-neutral-500);min-width:64px")}>
                          {v.label}
                        </span>
                        <span style={sx("font-size:16px")}>
                          {v.title}
                        </span>
                      </H>
                      {" "}
                    </Fragment>
                  ))}
                  {" "}
                </nav>
              </>
            ) : null}
            <section className="card elev-sm" style={sx("margin:56px auto 0;max-width:672px;padding:18px 16px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
              <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                  <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                  <path d="M14 8l3 3" />
                </svg>
                Twist My Story
              </div>
              <div className="card-title" style={sx("font-size:19px")}>
                {v.L.readCtaTitle}
              </div>
              <p className="card-body" style={sx("font-size:14px;white-space:pre-line")}>
                {v.L.readCtaBody}
              </p>
              <div style={sx("display:flex;margin-top:12px")}>
                <H tag="button" type="button" onClick={v.readStartOwn} style={sx("font:inherit;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:10px 24px;border-radius:999px;border:0;background:#796cbf;color:#fffdf8;box-shadow:0 3px 10px rgba(93,82,148,.18);cursor:pointer;transform:translateZ(0);backface-visibility:hidden;will-change:transform;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:#5d5294;box-shadow:0 5px 14px rgba(93,82,148,.24);transform:translateY(-1px) translateZ(0)")} sActive={sx("background:#423a6a;transform:translateZ(0)")}>
                  <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                    <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                  </svg>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:18px;line-height:1")}>
                    {v.readCtaLabel}
                  </span>
                </H>
              </div>
            </section>
          </main>
          <footer style={sx("padding:28px 20px 32px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 20px;font-size:12px")}>
            <a href={v.lgLegal} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.legal}</a>
            <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.terms}</a>
            <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:#8a857c")}>{v.W.privacy}</a>
          </footer>
        </>
      ) : null}
      {v.isStory ? (
        <>
          <main data-tms-story="" style={sx("max-width:800px;margin:0 auto;padding:clamp(12px,3vw,28px) clamp(16px,4vw,48px) 0;--gutter:calc(72px + clamp(20px,5vw,56px));--measure:min(664px, calc(min(800px, 100vw) - 2*clamp(16px,4vw,48px) - var(--gutter) - 36px))")}>
            {" "}
            <button type="button" data-tms-back="" className="btn btn-ghost" onClick={v.goBack} style={sx("margin-left:-4px")}>
              {v.backLabel}
            </button>
            {" "}
            <header style={sx("margin:18px 0 40px")}>
              {v.story.isInbound ? (
                <>
                  <div style={sx("margin:0 0 10px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--color-accent)")}>
                    {v.L.inviteNewTag}
                  </div>
                </>
              ) : null}
              {" "}
              {v.story.inSeries ? (
                <>
                  {" "}
                  <H tag="button" type="button" onClick={v.openSeries} style={sx("display:inline-flex;align-items:center;gap:8px;margin:0 0 10px;padding:0;border:0;background:none;font:inherit;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--color-accent);cursor:pointer")} sHover={sx("color:var(--color-accent-400)")}>
                    {v.story.seriesKicker}
                  </H>
                  {" "}
                </>
              ) : null}
              {" "}
              <div className={v.bookOn ? "tms-book-gap" : undefined} style={sx("display:flex;align-items:flex-start;gap:10px;margin:0 0 12px")}>
                <h1 data-tms-stitle="" style={sx("flex:1 1 auto;min-width:0;font-family:'EB Garamond','Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-weight:400;font-size:clamp(32px,5.2vw,46px);line-height:1.08;letter-spacing:0;margin:0;text-wrap:wrap")}>
                  {v.story.title}
                </h1>
                {" "}
                {v.storyEditable ? (
                  <>
                    <button type="button" className="btn btn-ghost btn-icon" onClick={v.editStoryTitle} aria-label={v.L.editStoryTitle} title={v.L.editStoryTitle} style={sx("flex:none;margin-top:6px;color:var(--color-neutral-500)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                        <path d="M14 8l3 3" />
                      </svg>
                    </button>
                  </>
                ) : null}
                {" "}
              </div>
              <div className={v.bookOn ? "tms-book-gap" : undefined} style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;font-size:13px;color:var(--color-neutral-400)")}>
                {" "}
                {v.story.notInbound ? (
                  <>
                    <span>
                      {v.withLineCap}
                    </span>
                  </>
                ) : null}
                {" "}
                <span>
                  {v.story.periodLine}
                </span>
                {" "}
                <span>
                  {v.story.chaptersLabel}
                </span>
                {" "}
                <span data-tms-tools="">
                  {v.story.showSettings ? (
                  <>
                    <H tag="button" type="button" onClick={v.toggleColors} aria-expanded={v.colorsOpen} style={sx("display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:0;font:inherit;font-size:13px;color:var(--color-accent-300);cursor:pointer")} sHover={sx("color:var(--color-accent)")}>
                        <span style={sx(`width:12px;height:12px;border-radius:50%;flex:none;background:${v.story.myColor};transition:background .2s ease`)} />
                        {v.L.colorBtn}
                      </H>
                      <H tag="button" type="button" onClick={v.openSettings} style={sx("display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:0;font:inherit;font-size:13px;color:var(--color-accent-300);cursor:pointer")} sHover={sx("color:var(--color-accent)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
                        <path d="M13.12 4.48L14.25 2.26A10 10 0 0 1 17.3 3.52L16.52 5.89A7.6 7.6 0 0 1 18.11 7.48L18.11 7.48L20.48 6.7A10 10 0 0 1 21.74 9.75L19.52 10.88A7.6 7.6 0 0 1 19.52 13.12L19.52 13.12L21.74 14.25A10 10 0 0 1 20.48 17.3L18.11 16.52A7.6 7.6 0 0 1 16.52 18.11L16.52 18.11L17.3 20.48A10 10 0 0 1 14.25 21.74L13.12 19.52A7.6 7.6 0 0 1 10.88 19.52L10.88 19.52L9.75 21.74A10 10 0 0 1 6.7 20.48L7.48 18.11A7.6 7.6 0 0 1 5.89 16.52L5.89 16.52L3.52 17.3A10 10 0 0 1 2.26 14.25L4.48 13.12A7.6 7.6 0 0 1 4.48 10.88L4.48 10.88L2.26 9.75A10 10 0 0 1 3.52 6.7L5.89 7.48A7.6 7.6 0 0 1 7.48 5.89L7.48 5.89L6.7 3.52A10 10 0 0 1 9.75 2.26L10.88 4.48A7.6 7.6 0 0 1 13.12 4.48Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      {v.L.editSettings}
                    </H>
                  </>
                ) : null}
                {" "}
                {v.storyCanShare ? (
                  <>
                    <H tag="button" type="button" onClick={v.openStoryShare} style={sx("display:inline-flex;align-items:center;gap:6px;background:none;border:0;padding:0;font:inherit;font-size:13px;color:var(--color-accent-300);cursor:pointer")} sHover={sx("color:var(--color-accent)")}>
                      <svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                        <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                      </svg>
                      {v.L.shareShort}
                    </H>
                  </>
                ) : null}
                </span>
                {" "}
                {v.invTop ? (
                  <>
                    <div ref={v.invPopRef} style={sx("position:relative;display:inline-flex")}>
                      {" "}
                      <H tag="button" type="button" onClick={v.toggleInvPop} aria-expanded={v.invPopOpen} style={sx("display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--color-accent-600);background:transparent;font:inherit;font-size:13px;color:var(--color-accent-300);cursor:pointer;transition:background .15s ease, border-color .15s ease")} sHover={sx("background:var(--color-accent-900);border-color:var(--color-accent-500)")}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
                          <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                        </svg>
                        {v.L.invLinkShort}
                      </H>
                      {" "}
                      {v.invPopOpen ? (
                        <>
                          <div className="dialog-backdrop" onClick={v.closeInvPop} style={sx("z-index:40;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
                            <div className="dialog" role="dialog" aria-modal="true" aria-label={v.invHead} onClick={v.stopInvPop} style={sx("width:min(440px,100%);box-sizing:border-box;display:flex;flex-direction:column;gap:12px;text-align:left;animation:tms-rise .25s ease-out")}>
                              <div style={sx("display:flex;align-items:flex-start;justify-content:space-between;gap:12px")}>
                                <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:26px;line-height:1.1;color:var(--color-text)")}>
                                  {v.invHead}
                                </div>
                                {" "}
                                {v.invShowX ? (
                                  <>
                                    <button type="button" className="btn btn-ghost btn-icon" onClick={v.closeInvPop} aria-label={v.L.invClose} style={sx("flex:none;width:32px;height:32px;margin:-4px -6px 0 0;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%")}>
                                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                                        <path d="M3.5 3.5l9 9" />
                                        <path d="M12.5 3.5l-9 9" />
                                      </svg>
                                    </button>
                                  </>
                                ) : null}
                                {" "}
                              </div>
                              <p data-tms-linkline="" style={sx("margin:0;font-size:15px;line-height:1.45;color:var(--color-neutral-300);text-wrap:pretty")}>
                                {v.invLead}
                              </p>
                              <SendLink d={v.invSendVals} L={v.L} />
                              {" "}
                              {v.invGotIt ? (
                                <>
                                  <H tag="button" type="button" onClick={v.closeInvPop} style={sx("font:inherit;width:100%;min-height:46px;margin-top:4px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease")} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                                    <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                                      {v.L.invGotIt}
                                    </span>
                                  </H>
                                </>
                              ) : null}
                              {" "}
                                                            {" "}
                            </div>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
              {v.story.isInbound ? (
                <>
                  <section className="card elev-sm" style={sx("margin:16px -16px 0;padding:12px 16px;gap:4px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" style={sx("flex:none")}>
                        <path d="M224 48H32a8 8 0 0 0-8 8v136a16 16 0 0 0 16 16h176a16 16 0 0 0 16-16V56a8 8 0 0 0-8-8Zm-20.57 16L128 133.15 52.57 64ZM216 192H40V74.19l82.59 75.71a8 8 0 0 0 10.82 0L216 74.19Z" />
                      </svg>
                      {v.L.inviteTag}
                    </div>
                    <div className="card-title" style={sx("font-size:16px")}>
                      {v.story.inboundLine}
                    </div>
                    <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                      {v.story.inboundSub}
                    </p>
                    <div style={sx("display:flex;flex-wrap:wrap;gap:10px;margin-top:6px")}>
                      {" "}
                      <button type="button" className="btn btn-primary" onClick={v.inboundAccept}>
                        {v.L.joinAccept}
                      </button>
                      {" "}
                      <button type="button" className="btn btn-ghost" onClick={v.inboundDecline}>
                        {v.L.joinDecline}
                      </button>
                      {" "}
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.matchedTop ? (
                <>
                  <section className="card elev-sm" style={sx("margin:16px -16px 0;padding:12px 16px;gap:4px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <circle cx="9" cy="8" r="3.2" />
                        <circle cx="16.5" cy="9.5" r="2.6" />
                        <path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8M14.5 14.6c.6-.2 1.3-.3 2-.3 2.2 0 3.9 1.5 4.4 4" />
                      </svg>
                      {v.story.matchedKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:16px")}>
                      {v.story.matchedTitle}
                    </div>
                    <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                      {v.story.matchedLine}
                      {v.story.matchedPrivate ? (
                        <>
                          {" "}{v.story.privateLineText}
                        </>
                      ) : null}
                    </p>
                    {v.story.matchedHint ? (
                      <>
                        <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                          {v.story.firstHint}
                        </p>
                      </>
                    ) : null}
                  </section>
                </>
              ) : null}
              {v.story.joinedTop ? (
                <>
                  <section className="card elev-sm" style={sx("margin:16px -16px 0;padding:12px 16px;gap:4px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <circle cx="9" cy="8" r="3.2" />
                        <circle cx="16.5" cy="9.5" r="2.6" />
                        <path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8M14.5 14.6c.6-.2 1.3-.3 2-.3 2.2 0 3.9 1.5 4.4 4" />
                      </svg>
                      {v.L.acceptedKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:16px")}>
                      {v.story.joinedTitle}
                    </div>
                    <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                      {v.story.firstHint}
                    </p>
                  </section>
                </>
              ) : null}
              {v.story.randomSearchTop ? (
                <>
                  <section className="card elev-sm" style={sx("margin:16px -16px 0;padding:12px 16px;gap:4px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <circle cx="11" cy="11" r="6.5" />
                        <path d="M20 20l-4.3-4.3" />
                      </svg>
                      {v.L.randomKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:16px")}>
                      {v.L.randomTitle}
                    </div>
                    {v.story.hasRematch ? (
                      <>
                        <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45;font-style:italic")}>
                          {v.story.rematchNote}
                        </p>
                      </>
                    ) : null}
                    <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                      {v.story.topBefore ? (
                        <>
                          {v.L.randomLine}
                        </>
                      ) : null}
                      {v.story.topAfter ? (
                        <>
                          {v.story.waitInviteLine}
                        </>
                      ) : null}
                    </p>
                    <div style={sx("margin-top:2px")}>
                      <button type="button" className="btn btn-ghost" onClick={v.askCancelInvite} style={sx("margin-left:-4px;font-size:13px")}>
                        {v.story.cancelLabel}
                      </button>
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.inviteDeclined ? (
                <>
                  <section className="card elev-sm" style={sx("margin:16px -16px 0;padding:12px 16px;gap:4px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
                      </svg>
                      {v.story.declinedKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:16px")}>
                      {v.story.declinedTitle}
                    </div>
                    <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                      {v.story.declinedBody}
                    </p>
                    <div style={sx("position:relative;display:flex;flex-wrap:wrap;gap:8px;margin-top:4px")}>
                      {" "}
                      {v.declHasPast ? (
                        <>
                          <button type="button" className="btn btn-secondary" onClick={v.toggleDeclPicker} style={sx("display:inline-flex;align-items:center;gap:6px")}>
                            {v.L.declPast}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </>
                      ) : null}
                      {" "}
                      <button type="button" className="btn btn-secondary" onClick={v.askReinviteLink}>
                        {v.L.declLink}
                      </button>
                      {" "}
                      <button type="button" className="btn btn-ghost" onClick={v.askDelStory} style={sx("margin-left:auto;align-self:center")}>
                        {v.L.delStory}
                      </button>
                      {" "}
                      {v.declPicker ? (
                        <>
                          <div onClick={v.toggleDeclPicker} style={sx("position:fixed;inset:0;z-index:4")} />
                          <div role="listbox" style={sx("position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:5;max-height:216px;overflow-y:auto;padding:4px;background:var(--color-surface);border:1px solid var(--color-divider);border-radius:var(--radius-md);box-shadow:var(--shadow-md);display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:2px")}>
                            {" "}
                            {(v.declPastList || []).map((p, __i0) => (
                              <Fragment key={__i0}>
                                {" "}
                                <H tag="button" type="button" role="option" onClick={p.pick} style={sx("display:flex;align-items:center;gap:8px;padding:6px 8px;border:0;border-radius:var(--radius-sm);background:transparent;font:inherit;font-size:14px;text-align:left;color:var(--color-text);cursor:pointer")} sHover={sx("background:var(--color-accent-900)")}>
                                  <span style={sx(`flex:none;width:24px;height:24px;border-radius:50%;background:${p.avBg};color:${p.avFg};display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:14px`)}>
                                    {p.av}
                                  </span>
                                  {p.label}
                                </H>
                                {" "}
                              </Fragment>
                            ))}
                            {" "}
                          </div>
                        </>
                      ) : null}
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.themLeft ? (
                <>
                  <section className="card elev-sm" style={sx("margin:16px -16px 0;padding:12px 16px;gap:4px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
                      </svg>
                      {v.L.themLeftKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:16px")}>
                      {v.story.themLeftTitle}
                    </div>
                    <p className="card-body" style={sx("margin:0;font-size:13px;line-height:1.45")}>
                      {v.story.themLeftBody}
                    </p>
                    <div style={sx("position:relative;display:flex;flex-wrap:wrap;gap:8px;margin-top:4px")}>
                      {" "}
                      {v.declHasPast ? (
                        <>
                          <button type="button" className="btn btn-secondary" onClick={v.toggleDeclPicker} style={sx("display:inline-flex;align-items:center;gap:6px")}>
                            {v.L.declPast}
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </>
                      ) : null}
                      {" "}
                      <button type="button" className="btn btn-secondary" onClick={v.askReinviteLink}>
                        {v.L.declLink}
                      </button>
                      {" "}
                      <button type="button" className="btn btn-ghost" onClick={v.letSleep} style={sx("margin-left:auto;align-self:center")}>
                        {v.L.shelveCta}
                      </button>
                      {" "}
                      {v.declPicker ? (
                        <>
                          <div onClick={v.toggleDeclPicker} style={sx("position:fixed;inset:0;z-index:4")} />
                          <div role="listbox" style={sx("position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:5;max-height:216px;overflow-y:auto;padding:4px;background:var(--color-surface);border:1px solid var(--color-divider);border-radius:var(--radius-md);box-shadow:var(--shadow-md);display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:2px")}>
                            {" "}
                            {(v.declPastList || []).map((p, __i0) => (
                              <Fragment key={__i0}>
                                {" "}
                                <H tag="button" type="button" role="option" onClick={p.pick} style={sx("display:flex;align-items:center;gap:8px;padding:6px 8px;border:0;border-radius:var(--radius-sm);background:transparent;font:inherit;font-size:14px;text-align:left;color:var(--color-text);cursor:pointer")} sHover={sx("background:var(--color-accent-900)")}>
                                  <span style={sx(`flex:none;width:24px;height:24px;border-radius:50%;background:${p.avBg};color:${p.avFg};display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:14px`)}>
                                    {p.av}
                                  </span>
                                  {p.label}
                                </H>
                                {" "}
                              </Fragment>
                            ))}
                            {" "}
                          </div>
                        </>
                      ) : null}
                    </div>
                  </section>
                </>
              ) : null}
            </header>
            {v.sealOn ? (
              <>
                <div role="status" onClick={v.sealClose} style={sx("position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:color-mix(in srgb, var(--color-bg) 72%, transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;animation:tmsSealBg 3.2s ease forwards")}>
                  <div style={sx("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;max-width:440px")}>
                    {" "}
                    <span style={sx("font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--color-neutral-500);animation:tmsSealUp 3.2s ease forwards")}>
                      {v.sealKicker}
                    </span>
                    {" "}
                    <span style={sx("width:120px;height:1px;background:color-mix(in srgb, var(--color-text) 40%, transparent);transform-origin:center;animation:tmsSealLine 3.2s cubic-bezier(.6,0,.2,1) forwards")} />
                    {" "}
                    <p style={sx("margin:6px 0 0;font-family:'IM Fell English',Georgia,serif;font-size:clamp(28px,6vw,38px);line-height:1.15;color:var(--color-text);text-wrap:balance;animation:tmsSealUp 3.2s ease forwards")}>
                      {v.sealTitle}
                    </p>
                  </div>
                </div>
              </>
            ) : null}
            {v.hasToc ? (
              <>
                <nav data-tms-toc="" aria-label={v.L.contents} style={sx("position:fixed;top:50%;right:clamp(6px,1.6vw,20px);transform:translateY(-50%);z-index:5;display:flex;flex-direction:column;align-items:flex-end;gap:9px")}>
                  {" "}
                  <span style={sx("font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--color-neutral-500);padding-bottom:2px")}>
                    {v.L.tocTitle}
                  </span>
                  {" "}
                  {(v.toc || []).map((t, __i0) => (
                    <Fragment key={__i0}>
                      {" "}
                      <H tag="a" href={t.href} onClick={t.go} title={t.tip} aria-label={t.tip} style={sx(`display:flex;align-items:center;gap:7px;padding:2px 0;text-decoration:none;font-size:10px;letter-spacing:.1em;font-feature-settings:'tnum' 1;color:${t.color}`)} sHover={sx("color:var(--color-accent-200)")}>
                        {" "}
                        <span style={sx(`flex:none;display:block;width:${t.tick};height:0;border-top:1px solid currentColor;transition:width .2s ease`)} />
                        {t.label}{" "}
                      </H>
                      {" "}
                    </Fragment>
                  ))}
                  {" "}
                </nav>
              </>
            ) : null}
            {v.story.hasChapters ? (
              <>
                <article data-tms-article="" style={sx("container-type:inline-size;display:grid;grid-template-columns:72px var(--measure);gap:0 clamp(20px,5vw,56px);align-items:baseline")}>
                  {(v.story.blocks || []).map((b, __i0) => (
                    <Fragment key={__i0}>
                      {b.isHeading ? (
                        <>
                          <div data-tms-head="" id={b.anchor} style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid;margin:38px 0 22px;scroll-margin-top:24px;position:relative")}>
                            <div style={sx("grid-column:2;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;position:relative")}>
                              {" "}
                              {b.smallNum ? (
                                <>
                                  <span style={sx("font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--color-neutral-500);font-feature-settings:'tnum' 1")}>
                                    {b.num}
                                  </span>
                                </>
                              ) : null}
                              {" "}
                              {b.bigNum ? (
                                <>
                                  <span style={sx("font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;letter-spacing:0")}>
                                    {b.num}
                                  </span>
                                </>
                              ) : null}
                              {" "}
                              {b.hasTitle ? (
                                <>
                                  <span style={sx("font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;letter-spacing:0")}>
                                    {b.title}
                                  </span>
                                </>
                              ) : null}
                              {" "}
                              <span style={sx("width:44px;height:1px;margin-top:4px;background:var(--color-accent)")} />
                              {" "}
                            </div>
                            {" "}
                            {b.canEdit ? (
                              <>
                                <button type="button" className="btn btn-ghost btn-icon" onClick={b.edit} aria-label={v.L.editChapterTitle} title={v.L.editChapterTitle} style={sx("position:absolute;right:calc(var(--gutter) + var(--measure) - 100cqw);top:50%;transform:translateY(-50%);color:var(--color-neutral-500)")}>
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                                    <path d="M14 8l3 3" />
                                  </svg>
                                </button>
                              </>
                            ) : null}
                            {" "}
                          </div>
                        </>
                      ) : null}
                      {b.isEditing ? (
                        <>
                          <div data-tms-row="" style={sx("grid-column:1 / -1;display:grid;grid-template-columns:subgrid")}>
                            <div data-tms-meta="" style={sx("grid-column:1;display:flex;flex-direction:column;align-items:flex-end")}>
                              <span data-tms-date="" style={sx("font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:var(--color-neutral-600);font-feature-settings:'tnum' 1;padding-top:11px;white-space:nowrap")}>
                                {b.date}
                              </span>
                            </div>
                            <div style={sx("grid-column:2;display:flex;flex-direction:column;gap:18px;padding-top:4px")}>
                              <div data-tms-rt="" contentEditable={true} ref={v.mountRetouch} onKeyDown={b.onKey} role="textbox" aria-multiline="true" aria-label={v.L.retouchTip} style={sx(`font-size:17px;line-height:1.58;text-align:justify;hyphens:auto;tab-size:1.6em;-moz-tab-size:1.6em;white-space:pre-wrap;overflow-wrap:break-word;color:${b.color};caret-color:${b.color};outline:1px dashed color-mix(in srgb, var(--color-text) 28%, transparent);outline-offset:8px;border-radius:2px`)} suppressContentEditableWarning />
                              <div style={sx("display:flex;align-items:center;justify-content:flex-end;gap:8px")}>
                                <button type="button" className="btn btn-ghost" onClick={b.cancel}>
                                  {v.L.cancel}
                                </button>
                                <button type="button" className="btn btn-primary" onClick={b.save}>
                                  {v.L.save}
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : null}
                      {b.isText ? (
                        <>
                          <div data-tms-row="" onMouseEnter={b.hoverIn} onMouseMove={b.hoverMove} onMouseLeave={b.hoverOut} onClick={b.tap} style={sx(`grid-column:1 / -1;display:grid;grid-template-columns:subgrid;margin-top:${b.gap};position:relative;cursor:${b.cursor}`)}>
                            <div data-tms-meta="" style={sx("grid-column:1;display:flex;flex-direction:column;align-items:flex-end;gap:2px")}>
                              <span data-tms-date="" style={sx("font-size:11px;line-height:1.58;text-align:right;letter-spacing:.04em;text-transform:uppercase;color:var(--color-neutral-600);font-feature-settings:'tnum' 1;padding-top:5px;white-space:nowrap")}>
                                {b.date}
                              </span>
                            </div>
                            <p data-turn={b.turn} style={sx(`grid-column:2;margin:0;font-size:17px;line-height:1.58;text-indent:${b.indent};color:${b.color};text-align:justify;hyphens:auto;background:${b.hl};box-shadow:0 0 0 4px ${b.hl};border-radius:2px`)}>
                              {b.rich}
                            </p>
                          </div>
                        </>
                      ) : null}
                    </Fragment>
                  ))}
                </article>
              </>
            ) : null}
            <div style={sx("margin-top:44px;display:flex;flex-direction:column;gap:16px")}>
              {v.perAsk ? (
                <section data-tms-period="" className="card elev-sm" style={sx("margin-bottom:44px;padding:16px 18px;gap:6px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                  <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                    {v.L.turnsHead}
                  </div>
                  <div className="card-title" style={sx("font-size:17px")}>{v.perAskTitle}</div>
                  <p className="card-body" style={sx("margin:6px 0 0;font-size:14px;line-height:1.45")}>{v.L.perAskLine}</p>
                  <div style={sx("display:flex;flex-wrap:wrap;gap:8px;margin-top:6px")}>
                    <button type="button" className="btn btn-primary" onClick={v.perAccept}>{v.L.perAccept}</button>
                    <button type="button" className="btn btn-secondary" onClick={v.perKeep}>{v.perKeepLabel}</button>
                  </div>
                </section>
              ) : null}
              {v.perAnswer ? (
                <section data-tms-period="" className="card elev-sm" style={sx("margin-bottom:44px;padding:16px 18px;gap:6px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                  <div style={sx("display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                    {v.L.turnsHead}
                  </div>
                  <div className="card-title" style={sx("font-size:17px")}>{v.perAnswerTitle}</div>
                  {v.perAnswerLine ? <p className="card-body" style={sx("margin:0;font-size:14px;line-height:1.45")}>{v.perAnswerLine}</p> : null}
                  <div style={sx("display:flex;margin-top:6px")}>
                    <button type="button" className="btn btn-secondary" onClick={v.perAnswerOk}>{v.L.perOk}</button>
                  </div>
                </section>
              ) : null}
              {v.story.isOpenOffer ? (
                <>
                  <section className="card elev-sm" style={sx("padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <circle cx="12" cy="14" r="7.5" />
                        <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                      </svg>
                      <span style={sx("flex:1;min-width:0")}>
                        {v.story.openKicker}
                      </span>
                      <span style={sx("flex:none;display:inline-flex;align-items:center;gap:6px;letter-spacing:normal;text-transform:none;font-size:13px;font-feature-settings:'tnum' 1;color:var(--color-neutral-500)")}>
                        {v.story.openLeft}
                      </span>
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.openOfferTitle}
                    </div>
                    <p className="card-body" style={sx("font-size:14px")}>
                      {v.story.openOfferLine}
                    </p>
                    <div style={sx("display:flex;flex-wrap:wrap;gap:10px;margin-top:4px")}>
                      {" "}
                      <button type="button" className="btn btn-primary" onClick={v.takePen}>
                        {v.L.takePen}
                      </button>
                      {" "}
                      {v.story.canLeave ? (
                        <>
                          <button type="button" className="btn btn-ghost" onClick={v.leavePen}>
                            {v.story.leaveLabel}
                          </button>
                        </>
                      ) : null}
                      {" "}
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.isOpenLate ? (
                <>
                  <section className="card elev-sm" style={sx("padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <circle cx="12" cy="14" r="7.5" />
                        <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                      </svg>
                      {v.story.openKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.openLateTitle}
                    </div>
                    <p className="card-body" style={sx("font-size:14px")}>
                      {v.story.openLateLine}
                    </p>
                  </section>
                </>
              ) : null}
              {v.story.isPaused ? (
                <section data-tms-paused="" className="card elev-sm" style={sx(`margin-bottom:${v.story.myTurn ? "44px" : "0"};padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)`)}>
                  <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" style={sx("flex:none")}><path d="M9 5.5v13M15 5.5v13" /></svg>
                    {v.L.paused}
                  </div>
                  <div className="card-title" style={sx("font-size:19px")}>{v.story.pausedUntil}</div>
                  <p className="card-body" style={sx("margin:0;font-size:14px")}>{v.story.pausedLine}</p>
                  {v.story.myTurn ? (
                    <div style={sx("display:flex;margin-top:4px")}>
                      <button type="button" className="btn btn-primary" onClick={v.resumeNow}>{v.L.pauseResume}</button>
                    </div>
                  ) : null}
                </section>
              ) : null}
              {v.story.isRespond ? (
                <>
                  <section className="card elev-md" style={sx("padding:18px;gap:10px")}>
                    <div style={sx(`display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${v.story.theirColor}`)}>
                      <span style={sx(`width:28px;height:0;border-top:1px solid ${v.story.theirColor};flex:none`)} />
                      {v.story.respondKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.respondTitle}
                    </div>
                    <p className="card-body" style={sx("font-size:14px")}>
                      {v.L.respondBody}
                    </p>
                    <div style={sx("display:flex;flex-wrap:wrap;gap:8px;margin-top:4px")}>
                      <button type="button" className="btn btn-primary" onClick={v.askConfirmEnd}>
                        {v.L.agreeEnd}
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={v.keepWriting}>
                        {v.L.keepWriting}
                      </button>
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.isWrite ? (
                <>
                  <section style={sx("display:flex;flex-direction:column;gap:10px;margin-top:-16px")}>
                    {v.chapterShown ? (
                      <>
                        <div data-tms-head="" id="tms-ch-new" onClick={v.chapterHeadClick} style={sx(`cursor:${v.chHeadCursor};scroll-margin-top:24px;margin:8px 0 12px var(--gutter);width:var(--measure);display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;position:relative`)}>
                          {" "}
                          {v.chapterPencil ? (
                            <>
                              <span style={sx("display:inline-flex;align-items:center;gap:6px;margin-right:-34px")}>
                                <span style={sx("font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;letter-spacing:0;color:var(--color-text)")}>
                                  {v.chapterFieldLabel}
                                </span>
                                <button type="button" className="btn btn-ghost btn-icon" aria-label={v.L.editChapterTitle} title={v.L.editChapterTitle} style={sx("color:var(--color-neutral-500)")}>
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
                                    <path d="M14 8l3 3" />
                                  </svg>
                                </button>
                              </span>
                            </>
                          ) : null}
                          {v.chapterHasField ? (
                            <>
                              <span style={sx("font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--color-neutral-500);font-feature-settings:'tnum' 1")}>
                                {v.chapterFieldLabel}
                              </span>
                            </>
                          ) : null}
                          {" "}
                          {v.chapterOpen ? (
                            <>
                              <div style={sx("position:relative;width:100%")}>
                                {v.chapterNameEmpty ? (
                                  <>
                                    {v.chapterPhOn ? (
                                      <>
                                        <span aria-hidden="true" style={sx("position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;gap:10px;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;font-style:italic;color:var(--color-neutral-600);pointer-events:none")}>
                                          <span>
                                            {v.chapterPhText}
                                          </span>
                                          <svg data-tms-phpen="" width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" style={sx(`display:${v.chPhPenDisp};flex:none;color:var(--color-neutral-600)`)}>
                                            <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                                          </svg>
                                        </span>
                                      </>
                                    ) : null}
                                  </>
                                ) : null}
                                <H tag="input" type="text" autoFocus={true} value={v.chapterName} onChange={v.onChapterName} onFocus={v.chapterFocusOn} onBlur={v.chapterFocusOff} aria-label={v.chapterPlaceholder} style={sx("width:100%;box-sizing:border-box;padding:0 36px;border:0;outline:none;background:transparent;text-align:center;font-family:'IM Fell English',Georgia,serif;font-weight:400;font-size:26px;line-height:1.2;color:var(--color-text)")} sFocus={sx("outline:none")} />
                              </div>
                            </>
                          ) : null}
                          {" "}
                          <svg aria-hidden="true" width="44" height="1" viewBox="0 0 44 1" style={sx("display:block;flex:none;margin:4px auto 0;overflow:visible")}>
                            <rect width="44" height="1" fill="var(--color-accent)" shapeRendering="crispEdges" />
                          </svg>
                          {" "}
                          {v.chapterCancelable ? (
                            <>
                              <button data-tms-chx="" type="button" className="btn btn-ghost btn-icon" onClick={v.cancelChapter} aria-label={v.L.remove} title={v.L.remove} style={sx("position:absolute;right:0;top:0;color:var(--color-neutral-500)")}>
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                                  <path d="M4.5 4.5l7 7" />
                                  <path d="M11.5 4.5l-7 7" />
                                </svg>
                              </button>
                            </>
                          ) : null}
                          {" "}
                        </div>
                      </>
                    ) : null}
                    {v.italTopRow ? (
                      <>
                        <div style={sx("position:sticky;top:80px;z-index:15;height:0;margin-bottom:-10px;pointer-events:none")}>
                          <H tag="button" data-tms-ital="" type="button" onMouseDown={v.keepFocus} onClick={v.toggleItalic} aria-pressed={v.italicOn} aria-label={v.L.toolItalic} title={`${v.L.toolItalic} (Ctrl/⌘ I)`} style={sx(`pointer-events:auto;position:absolute;top:-5px;left:${v.italLeft};width:28px;height:28px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;padding:0 0 1px 1px;border-radius:7px;border:1px solid ${v.italicBarBd};background:${v.italicBgSolid};font-family:'EB Garamond','Iowan Old Style',Georgia,serif;font-style:italic;font-weight:400;font-size:19px;line-height:1;color:${v.italicBarFg};cursor:pointer;transition:color .2s,border-color .2s,background .2s`)} sHover={sx("border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} sFocus={sx("outline:none")} sActive={sx("outline:none")}>
                            I
                          </H>
                        </div>
                      </>
                    ) : null}
                    <div style={sx(`position:relative;display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${v.story.myColor}`)}>
                      <span style={sx(`width:28px;height:0;border-top:1px solid ${v.story.myColor};flex:none`)} />
                      {v.story.nextLabel}{" "}
                      {v.suggestBtn ? (
                        <>
                          <H tag="button" data-tms-suggest="" type="button" onClick={v.openSuggest} title={v.L.suggestLink} aria-label={v.L.suggestLink} onMouseEnter={v.sgHoverOn} onMouseLeave={v.sgHoverOff} onFocus={v.sgHoverOn} onBlur={v.sgHoverOff} style={sx(`position:absolute;top:50%;left:calc(var(--gutter) + var(--measure));transform:translate(-100%,-50%);height:28px;box-sizing:border-box;white-space:nowrap;letter-spacing:0;text-transform:none;display:inline-flex;align-items:center;gap:${v.suggestGap};padding:${v.suggestPad};border:1px solid var(--color-neutral-700);border-radius:999px;background:color-mix(in srgb, var(--color-surface) 70%, transparent);font:inherit;font-size:12.5px;line-height:1;color:var(--color-neutral-400);cursor:pointer;transition:color .2s,border-color .2s,background .2s,${v.suggestBtnTr}`)} sHover={sx("color:var(--color-text);border-color:var(--color-accent);background:var(--color-accent-900)")} sActive={sx("color:var(--color-accent-200);border-color:var(--color-accent-400)")}>
                            <svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M88 232h80" />
                              <path d="M78.7 167A79.5 79.5 0 0 1 48 104.5C47.8 61.1 82.7 25 126.1 24a80 80 0 0 1 51.3 143A24.3 24.3 0 0 0 168 186v6a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8v-6a24.1 24.1 0 0 0-9.3-19z" />
                            </svg>
                            <span style={sx(`display:inline-block;overflow:hidden;max-width:${v.suggestLblMax};opacity:${v.suggestLblOp};transition:${v.suggestTr}`)}>
                              {v.L.suggestLink}
                            </span>
                          </H>
                        </>
                      ) : null}
                      {" "}
                      {v.chapterInKicker ? (
                        <>
                          <button data-tms-chadd="" type="button" onClick={v.chapterAdd} onMouseEnter={v.chHoverOn} onMouseLeave={v.chHoverOff} onFocus={v.chHoverOn} onBlur={v.chHoverOff} aria-label={v.chapterAddText} style={sx("position:absolute;top:50%;left:calc(var(--gutter) + var(--measure) / 2);transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:10px;background:none;border:0;padding:6px 8px;font:inherit;font-size:10px;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;cursor:pointer;color:var(--color-neutral-600)")}>
                            <span style={sx(`display:block;clip-path:inset(0 ${v.chClip} 0 ${v.chClip});opacity:${v.chLblOp};transition:${v.chLblTr}`)}>
                              <span style={sx(`opacity:${v.chHovOp};color:${v.chLblColor};transition:color .2s,opacity .2s`)}>
                                <span data-tms-long="">
                                  {v.chapterAddText}
                                </span>
                                <span data-tms-short="" style={sx("display:none")}>
                                  {v.chapterAddShort}
                                </span>
                              </span>
                            </span>
                            <span aria-hidden="true" style={sx(`position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;box-sizing:border-box;border:0;background:var(--color-neutral-600);display:flex;align-items:center;justify-content:center;opacity:${v.chDotOp};transform:scale(${v.chDotSc});transition:${v.chDotTr};pointer-events:none`)} />
                          </button>
                        </>
                      ) : null}
                      {" "}
                    </div>
                    {v.story.isGranted ? (
                      <>
                        <div style={sx(`display:grid;grid-template-rows:${v.hintRows};opacity:${v.hintOp};margin-top:${v.hintMt};transition:grid-template-rows .55s cubic-bezier(.4,0,.2,1),opacity .3s,margin-top .55s cubic-bezier(.4,0,.2,1)`)}>
                          <div style={sx("overflow:hidden;min-height:0")}>
                            <p style={sx("margin:0;padding-bottom:4px;max-width:calc(var(--gutter) + var(--measure));font-size:12.5px;line-height:1.45;font-style:italic;text-wrap:pretty;color:var(--color-accent-300)")}>
                              {v.story.grantedTitle}
                            </p>
                          </div>
                        </div>
                      </>
                    ) : null}
                    {v.story.isClaimed ? (
                      <>
                        <div style={sx(`display:grid;grid-template-rows:${v.hintRows};opacity:${v.hintOp};margin-top:${v.hintMt};transition:grid-template-rows .55s cubic-bezier(.4,0,.2,1),opacity .3s,margin-top .55s cubic-bezier(.4,0,.2,1)`)}>
                          <div style={sx("overflow:hidden;min-height:0")}>
                            <p style={sx("margin:0;padding-bottom:4px;max-width:calc(var(--gutter) + var(--measure));font-size:12.5px;line-height:1.45;font-style:italic;text-wrap:pretty;color:var(--color-accent-300)")}>
                              {v.story.claimedNote}
                            </p>
                          </div>
                        </div>
                      </>
                    ) : null}
                    {v.graceInCard ? (
                      <>
                        <div style={sx(`display:grid;grid-template-rows:${v.hintRows};opacity:${v.hintOp};margin-top:${v.hintMt};transition:grid-template-rows .55s cubic-bezier(.4,0,.2,1),opacity .3s,margin-top .55s cubic-bezier(.4,0,.2,1)`)}>
                          <div style={sx("overflow:hidden;min-height:0")}>
                            <p style={sx("margin:0;padding-bottom:4px;max-width:calc(var(--gutter) + var(--measure));font-size:12.5px;line-height:1.45;font-style:italic;text-wrap:pretty;color:var(--color-accent-300)")}>
                              {v.graceCardHint}
                            </p>
                          </div>
                        </div>
                      </>
                    ) : null}
                    {v.firstUnderKicker ? (
                      <>
                        <div style={sx(`display:grid;grid-template-rows:${v.hintRows};opacity:${v.hintOp};margin-top:${v.hintMt};transition:grid-template-rows .55s cubic-bezier(.4,0,.2,1),opacity .3s,margin-top .55s cubic-bezier(.4,0,.2,1)`)}>
                          <div style={sx("overflow:hidden;min-height:0")}>
                            <p style={sx("margin:0;padding-bottom:4px;max-width:calc(var(--gutter) + var(--measure));font-size:12.5px;line-height:1.45;font-style:italic;text-wrap:pretty;color:var(--color-accent-300)")}>
                              {v.story.firstHint}
                            </p>
                          </div>
                        </div>
                      </>
                    ) : null}
                    {v.chapterUnderHint ? (
                      <>
                        <div style={sx("position:sticky;top:80px;z-index:15;height:0;margin-bottom:-10px;pointer-events:none")}>
                          <H tag="button" data-tms-ital="" type="button" onMouseDown={v.keepFocus} onClick={v.toggleItalic} aria-pressed={v.italicOn} aria-label={v.L.toolItalic} title={`${v.L.toolItalic} (Ctrl/⌘ I)`} style={sx(`pointer-events:auto;position:absolute;top:-2px;left:${v.italLeft};width:28px;height:28px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;padding:0 0 1px 1px;border-radius:7px;border:1px solid ${v.italicBarBd};background:${v.italicBgSolid};font-family:'EB Garamond','Iowan Old Style',Georgia,serif;font-style:italic;font-weight:400;font-size:19px;line-height:1;color:${v.italicBarFg};cursor:pointer;transition:color .2s,border-color .2s,background .2s`)} sHover={sx("border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} sFocus={sx("outline:none")} sActive={sx("outline:none")}>
                            I
                          </H>
                        </div>
                        <div style={sx("margin:-4px 0 -4px var(--gutter);width:var(--measure);display:flex;justify-content:center")}>
                          <button type="button" onClick={v.chapterAdd} onMouseEnter={v.chHoverOn} onMouseLeave={v.chHoverOff} onFocus={v.chHoverOn} onBlur={v.chHoverOff} aria-label={v.chapterAddText} style={sx("position:relative;display:inline-flex;align-items:center;gap:10px;background:none;border:0;padding:6px 8px;font:inherit;font-size:10px;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;cursor:pointer;color:var(--color-neutral-600)")}>
                            <span style={sx(`display:block;clip-path:inset(0 ${v.chClip} 0 ${v.chClip});opacity:${v.chLblOp};transition:${v.chLblTr}`)}>
                              <span style={sx(`opacity:${v.chHovOp};color:${v.chLblColor};transition:color .2s,opacity .2s`)}>
                                <span data-tms-long="">
                                  {v.chapterAddText}
                                </span>
                                <span data-tms-short="" style={sx("display:none")}>
                                  {v.chapterAddShort}
                                </span>
                              </span>
                            </span>
                            <span aria-hidden="true" style={sx(`position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;box-sizing:border-box;border:0;background:var(--color-neutral-600);display:flex;align-items:center;justify-content:center;opacity:${v.chDotOp};transform:scale(${v.chDotSc});transition:${v.chDotTr};pointer-events:none`)} />
                          </button>
                        </div>
                      </>
                    ) : null}
                    <div style={sx("position:relative")}>
                      {" "}
                      <span data-tms-rail="" aria-hidden="true" style={sx(`position:absolute;top:2px;bottom:0;left:calc(var(--gutter) - 14px);width:1px;background:linear-gradient(to bottom, ${v.story.myColor}, transparent);pointer-events:none`)} />
                      {" "}
                      <H tag="div" data-tms-editor="" contentEditable={v.editable} ref={v.mountEditor} onInput={v.onEditInput} onKeyDown={v.onEditKey} onKeyUp={v.onEditSelect} onMouseUp={v.onEditSelect} role="textbox" aria-multiline="true" aria-label={v.story.nextLabel} sFocus={sx("outline:none")} style={sx(`min-height:0;font-size:17px;line-height:1.58;padding:0 0 150px;border:0;outline:none;box-sizing:border-box;width:var(--measure);margin-left:var(--gutter);caret-color:${v.story.myColor};text-align:justify;hyphens:auto;tab-size:1.6em;-moz-tab-size:1.6em;white-space:pre-wrap;overflow-wrap:break-word;background:transparent;color:${v.story.myInk}`)} suppressContentEditableWarning />
                      {v.phShow ? (
                        <>
                          <div data-tms-ph="" style={sx(`position:absolute;top:${v.phTop};left:var(--gutter);width:var(--measure);text-indent:${v.phIndent};white-space:nowrap;font-style:italic;font-size:17px;line-height:1.58;color:var(--color-neutral-600);pointer-events:none`)}>
                            {v.story.placeholder}
                          </div>
                        </>
                      ) : null}
                    </div>
                    {v.vfGuestOn ? (
                      <>
                        <p style={sx("margin:14px 0 0 var(--gutter);max-width:var(--measure);font-size:13px;line-height:1.5;color:var(--color-neutral-400);text-wrap:pretty")}>
                          {v.vfGuestHint}
                        </p>
                      </>
                    ) : null}
                    <div style={sx(`position:fixed;left:0;right:0;bottom:0;z-index:20;pointer-events:none;background:linear-gradient(to top, var(--color-bg) 72%, transparent);transition:opacity .25s ease, transform .25s ease;opacity:${v.barOpacity};transform:${v.barShift};visibility:${v.barVis}`)}>
                      <div data-tms-bar="" style={sx(`max-width:800px;margin:0 auto;box-sizing:border-box;padding:34px clamp(16px,4vw,48px) calc(14px + env(safe-area-inset-bottom));display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 16px;pointer-events:${v.barPE}`)}>
                        <div data-tms-barl="" style={sx("grid-column:1;align-self:baseline;position:relative;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;font-size:13px;line-height:1.35")}>
                          {" "}
                          <span style={sx("display:inline-grid;color:var(--color-neutral-500);font-feature-settings:'tnum' 1;white-space:nowrap")}>
                            {v.stEmpty ? (
                              <>
                                <span>
                                  {v.stIdleText}
                                </span>
                              </>
                            ) : null}
                            {v.stHas ? (
                              <>
                                <span style={sx(`grid-area:1 / 1;visibility:${v.stSavingVis}`)}>
                                  {v.stSaving}
                                </span>
                                <span style={sx(`grid-area:1 / 1;visibility:${v.stSavedVis}`)}>
                                  {v.stSaved}
                                </span>
                              </>
                            ) : null}
                          </span>
                          {" "}
                          {v.propCan ? (
                            <>
                              {" "}
                              {v.propOff ? (
                                <>
                                  <H tag="button" type="button" onClick={v.propToggle} style={sx("background:none;border:0;padding:0;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:inherit;font-size:13px;cursor:pointer;color:var(--color-neutral-400);text-decoration:none;text-align:left;transition:color .2s")} sHover={sx("color:var(--color-text)")}>
                                    {v.L.proposeCheck}
                                  </H>
                                </>
                              ) : null}
                              {" "}
                              {v.propOn ? (
                                <>
                                  <span style={sx("display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;min-width:0")}>
                                    <span style={sx("font-style:italic;color:var(--color-accent-300)")}>
                                      {v.L.propOnLabel}
                                    </span>
                                    <H tag="button" type="button" onClick={v.propToggle} style={sx("background:none;border:0;padding:0;font:inherit;font-size:13px;cursor:pointer;color:var(--color-neutral-500)")} sHover={sx("color:var(--color-text)")}>
                                      {v.L.propUndo}
                                    </H>
                                  </span>
                                </>
                              ) : null}
                              {" "}
                            </>
                          ) : null}
                          {" "}
                        </div>
                        <div data-tms-barr="" style={sx("grid-column:2;align-self:baseline;display:flex;align-items:baseline;gap:14px")}>
                          {" "}
                          <span style={sx("font-size:13px;font-feature-settings:'tnum' 1;white-space:nowrap")}>
                            {v.story.notClaimed ? (
                              <>
                                <span style={sx(`color:${v.story.leftColor}`)}>
                                  {v.story.leftLine}
                                </span>
                              </>
                            ) : null}
                            {" "}
                            {v.story.isClaimed ? (
                              <>
                                <span style={sx(`color:${v.story.leftColor}`)}>
                                  {v.story.claimedLeft}
                                </span>
                              </>
                            ) : null}
                          </span>
                          {" "}
                          <button type="button" className="btn btn-primary" onClick={v.askCommit} disabled={v.commitDisabled} style={sx("flex:none;white-space:nowrap")}>
                            <span data-tms-long="">
                              {v.story.commitLabel}
                            </span>
                            <span data-tms-short="" style={sx("display:none")}>
                              {v.L.commit}
                            </span>
                          </button>
                          {" "}
                        </div>
                        <div style={sx(`grid-column:1 / -1;min-width:0;min-height:${v.propRowH};margin-top:-5px;display:flex;flex-direction:column;gap:3px;font-size:12px;line-height:1.3`)}>
                          {" "}
                          {v.propOn ? (
                            <>
                              <span style={sx("display:block;font-size:12.5px;font-style:italic;text-wrap:pretty;color:var(--color-accent-300)")}>
                                {v.story.proposalShort}
                              </span>
                            </>
                          ) : null}
                          {" "}
                        </div>
                      </div>
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.isWait ? (
                <>
                  <section style={sx("display:flex;flex-direction:column;gap:10px")}>
                    <div style={sx(`display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${v.story.theirColor}`)}>
                      <span style={sx(`width:28px;height:0;border-top:1px solid ${v.story.theirColor};flex:none`)} />
                      {v.story.nextLabel}
                    </div>
                    <div style={sx("font-family:var(--font-heading);font-weight:500;font-size:clamp(34px,5vw,46px);line-height:1.1;letter-spacing:-.015em;font-feature-settings:'tnum' 1")}>
                      {v.story.leftBig}
                    </div>
                    {v.story.resumedEarly ? <p style={sx("margin:0;font-size:14px;font-style:italic;color:var(--color-neutral-400)")}>{v.story.resumedEarly}</p> : null}
                    {v.story.myProposal ? (
                      <>
                        <p style={sx("margin:0;font-size:13px;color:var(--color-accent-300)")}>
                          {v.story.waitProposalNote}
                        </p>
                      </>
                    ) : null}
                  </section>
                </>
              ) : null}
              {v.waitInviteCard ? (
                <>
                  <section className="card elev-sm" style={sx("padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3.5 6.5l8.5 6.5 8.5-6.5" />
                      </svg>
                      {v.story.waitInviteKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.waitInviteTitle}
                    </div>
                    {v.story.hasRematch ? (
                      <>
                        <p className="card-body" style={sx("font-size:14px;font-style:italic")}>
                          {v.story.rematchNote}
                        </p>
                      </>
                    ) : null}
                    <p className="card-body" style={sx("font-size:14px")}>
                      {v.story.waitInviteLine}
                    </p>
                    {v.story.canCancel ? (
                      <>
                        <div>
                          <button type="button" className="btn btn-ghost" onClick={v.askCancelInvite} style={sx("margin-left:-4px")}>
                            {v.story.cancelLabel}
                          </button>
                        </div>
                      </>
                    ) : null}
                  </section>
                </>
              ) : null}
              {v.invC ? (
                <>
                  <section className="card elev-sm" style={sx("width:100%;max-width:480px;box-sizing:border-box;margin:0 auto;padding:22px 20px;gap:14px;text-align:center;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;justify-content:center;gap:9px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
                        <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                      </svg>
                      {v.L.inviteLinkKicker}
                    </div>
                    <p data-tms-linkline={v.invCardIsLinkLine ? "" : undefined} style={sx("margin:0 0 4px;font-size:15px;line-height:1.45;color:var(--color-text);text-wrap:balance")}>
                      {v.invCardLine}
                    </p>
                    <SendLink d={v.invSendVals} L={v.L} />
                  </section>
                </>
              ) : null}
              {v.story.isGrace ? (
                <>
                  <section className="card elev-sm" style={sx("padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("flex:none")}>
                        <circle cx="12" cy="14" r="7.5" />
                        <path d="M12 10.5V14l2.4 1.8M9.2 2.6h5.6M12 2.6v3.9M18.6 5.4l1.8 1.8" />
                      </svg>
                      {v.story.graceKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.graceTitle}
                    </div>
                    <p className="card-body" style={sx("font-size:14px")}>
                      {v.story.graceLine}
                    </p>
                  </section>
                </>
              ) : null}
              {v.story.isStalled ? (
                <>
                  <section className="card elev-sm" style={sx("padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                    <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      {v.story.stalledKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.stalledLine}
                    </div>
                    <div style={sx("display:flex")}>
                      <button type="button" className="btn btn-primary" onClick={v.askRescue}>
                        {v.L.wakeCta}
                      </button>
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.titleAsk ? (
                <>
                  <section className="card elev-md" style={sx("padding:18px;gap:10px;margin-bottom:24px")}>
                    <div style={sx(`display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${v.story.theirColor}`)}>
                      <span style={sx("width:28px;height:0;border-top:1px solid currentColor;flex:none")} />
                      {v.story.titleAskKicker}
                    </div>
                    <div className="card-title" style={sx("font-size:19px")}>
                      {v.story.titleAskTitle}
                    </div>
                    <p className="card-body" style={sx("font-size:14px")}>
                      {v.story.titleAskBody}
                    </p>
                    <div style={sx("display:flex;flex-wrap:wrap;gap:8px;margin-top:4px")}>
                      <button type="button" className="btn btn-primary" onClick={v.acceptTitleProposal}>
                        {v.story.titleAskAccept}
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={v.openCounterTitle}>
                        {v.L.counterTitleCta}
                      </button>
                    </div>
                  </section>
                </>
              ) : null}
              {v.story.titleWait ? (
                <>
                  <p style={sx("margin:0 0 20px;font-size:13px;color:var(--color-accent-300)")}>
                    {v.story.titleWaitNote}
                  </p>
                </>
              ) : null}
              {v.story.isEnded ? (
                <>
                  <section style={sx("display:flex;flex-direction:column;gap:10px")}>
                    <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                      <span style={sx("width:28px;height:0;border-top:1px solid var(--color-accent);flex:none")} />
                      {v.story.endedKicker}
                    </div>
                    <section className="card elev-sm" style={sx("margin-top:18px;padding:18px;gap:10px;border-color:var(--color-accent-700);box-shadow:var(--shadow-md)")}>
                      <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent)")}>
                        <svg width="15" height="15" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                          <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                        </svg>
                        {v.L.shareCta}
                      </div>
                      <p data-tms-linkline="" className="card-body" style={sx("margin:0;font-size:14px")}>
                        {v.L.shareSub}
                      </p>
                      <SendLink d={v.shareVals} L={v.L} />
                      {" "}
                      <H tag="button" type="button" onClick={v.previewShare} style={sx("align-self:flex-end;padding:0;border:0;background:none;font:inherit;font-size:13px;color:var(--color-accent-300);cursor:pointer")} sHover={sx("color:var(--color-accent)")}>
                        {v.L.readPreviewCta}{" "}→
                      </H>
                      {" "}
                    </section>
                  </section>
                  <nav style={sx("display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:28px")}>
                    {" "}
                    {v.story.canUnshelve ? (
                      <>
                        <button type="button" className="btn btn-primary" onClick={v.unshelve}>
                          {v.L.unshelveCta}
                        </button>
                      </>
                    ) : null}
                    {" "}
                    <span />
                    {" "}
                    {v.hasSequel ? (
                      <>
                        <button type="button" className="btn btn-secondary" onClick={v.openSequel}>
                          {v.story.sequelOpenCta}
                        </button>
                      </>
                    ) : null}
                    {" "}
                    {v.noSequel ? (
                      <>
                        <button type="button" className="btn btn-primary" onClick={v.startSequel}>
                          {v.proposeSequelCta}
                        </button>
                      </>
                    ) : null}
                    {" "}
                  </nav>
                </>
              ) : null}
            </div>
          </main>
        </>
      ) : null}
      {v.dlgNew ? (
        <>
          <div className="dialog-backdrop" data-tms-newbd="" onClick={v.newBdClick} style={sx("z-index:40;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
            <div className="dialog" data-tms-newdlg="" role="dialog" aria-label="New story" onClick={v.stop} style={sx(`position:relative;gap:12px;display:flex;flex-direction:column;flex:none;width:440px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);min-height:${v.nhDlgMinH};overflow-y:auto;overflow-x:hidden;box-sizing:border-box`)}>
              {v.nhMain ? (
                <>
                  <div style={sx(`display:flex;flex-direction:column;gap:12px;animation:${v.nhMainAnim}`)}>
                    <div data-tms-newhead="" style={sx("font-family:'IM Fell English',Georgia,serif;font-size:30px;line-height:1.1")}>
                      {v.newStoryHead}
                    </div>
                    {v.newWith ? (
                      <>
                        <div className="field" style={sx("margin:0")}>
                          <label>
                            {v.L.yourCoauthor}
                          </label>
                          <div style={sx("font-size:15px")}>
                            {v.newWithName}
                          </div>
                        </div>
                      </>
                    ) : null}
                    {v.newPairPick ? (
                      <>
                        <div style={sx("display:flex;flex-direction:column;gap:8px")}>
                          {v.nhFirstWelcome ? (
                            <>
                              <p style={sx("margin:-4px 0 -2px;font-family:'EB Garamond','Iowan Old Style',Georgia,serif;font-size:17px;line-height:1.4;font-style:italic;font-weight:400;color:#5c5750;text-wrap:pretty")}>
                                {v.L.nhFirstLine}
                              </p>
                            </>
                          ) : null}
                          {v.nhShowVia ? (
                            <>
                              <div style={sx("font-size:16px;font-weight:500;text-wrap:pretty")}>
                                {v.L.withWho}
                              </div>
                              <div style={sx("position:relative")}>
                                <div style={sx("display:flex;flex-wrap:wrap;gap:8px")}>
                                  {" "}
                                  {(v.nhVia || []).map((p, __i0) => (
                                    <Fragment key={__i0}>
                                      {" "}
                                      {p.isLink ? (
                                        <>
                                          <H tag="button" type="button" onClick={p.pick} aria-expanded={v.nhPicker} style={sx(`font:inherit;font-size:14px;display:inline-flex;align-items:center;gap:6px;min-height:40px;box-sizing:border-box;padding:5px 12px 5px 14px;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer`)} sHover={sx("border-color:var(--color-accent-500)")}>
                                            {p.label}
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                              <path d="M6 9l6 6 6-6" />
                                            </svg>
                                          </H>
                                        </>
                                      ) : null}
                                      {" "}
                                      {p.isPill ? (
                                        <>
                                          <H tag="button" type="button" onClick={p.pick} title={p.tip} aria-disabled={p.soon} style={sx(`font:inherit;font-size:14px;display:flex;align-items:center;gap:8px;padding:5px 14px 5px ${p.padL};border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:${p.cur};opacity:${p.op};transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                                            {" "}
                                            {p.hasAv ? (
                                              <>
                                                <span style={sx(`width:28px;height:28px;box-sizing:border-box;border-radius:50%;background:${p.avBg};color:${p.avFg};border:1.5px dashed ${p.avBd};display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:16px`)}>
                                                  {p.av}
                                                </span>
                                              </>
                                            ) : null}
                                            {p.label}
                                            {p.soon ? (
                                              <>
                                                <span style={sx("font-size:10px;letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:999px;background:var(--color-neutral-800);color:var(--color-neutral-400)")}>
                                                  {v.L.nhSoonBadge}
                                                </span>
                                              </>
                                            ) : null}
                                            {" "}
                                          </H>
                                        </>
                                      ) : null}
                                      {" "}
                                    </Fragment>
                                  ))}
                                  {" "}
                                </div>
                                {v.nhPicker ? (
                                  <>
                                    <div onClick={v.closeNhPicker} style={sx("position:fixed;inset:0;z-index:4")} />
                                    <div role="listbox" style={sx("position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:5;max-height:216px;overflow-y:auto;padding:4px;background:var(--color-surface);border:1px solid var(--color-divider);border-radius:var(--radius-md);box-shadow:var(--shadow-md);display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:2px")}>
                                      {" "}
                                      {(v.nhPickerList || []).map((p, __i0) => (
                                        <Fragment key={__i0}>
                                          {" "}
                                          <H tag="button" type="button" role="option" onClick={p.pick} style={sx(`display:flex;align-items:center;gap:8px;padding:6px 8px;border:0;border-radius:var(--radius-sm);background:${p.bg};font:inherit;font-size:14px;text-align:left;color:var(--color-text);cursor:pointer`)} sHover={sx("background:var(--color-accent-900)")}>
                                            <span style={sx(`flex:none;width:24px;height:24px;border-radius:50%;background:${p.avBg};color:${p.avFg};display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:14px`)}>
                                              {p.av}
                                            </span>
                                            {p.label}
                                          </H>
                                          {" "}
                                        </Fragment>
                                      ))}
                                      {" "}
                                    </div>
                                  </>
                                ) : null}
                              </div>
                            </>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                    {v.nhChosen ? (
                      <>
                        <div style={sx("display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb, var(--color-text) 3.5%, transparent)")}>
                          <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                            <span style={sx("font-size:13px;font-weight:500;color:var(--color-neutral-300)")}>
                              {v.L.nhTitle}
                            </span>
                            {" "}
                            <H tag="input" type="text" value={v.formTitle} onChange={v.onTitle} placeholder={v.L.nhTitlePh} style={sx("font:inherit;font-size:15px;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;box-shadow:none;transition:border-color .12s ease")} sFocus={sx("border-color:var(--color-neutral-500);outline:none;box-shadow:none")} />
                            <label style={sx("position:relative;display:flex;align-items:center;gap:8px;margin-top:4px;cursor:pointer;font-size:14px;color:var(--color-neutral-300)")}>
                              <input type="checkbox" checked={v.titleLater} onChange={v.toggleTitleLater} style={sx("position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none")} />
                              <span aria-hidden="true" style={sx(`width:16px;height:16px;flex:none;box-sizing:border-box;border-radius:4px;border:1.5px solid ${v.titleLaterB};background:${v.titleLaterG};display:flex;align-items:center;justify-content:center;color:var(--color-surface);transition:background .12s ease, border-color .12s ease`)}>
                                {v.titleLater ? (
                                  <>
                                    <svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor">
                                      <path d="M232.49 80.49l-128 128a12 12 0 0 1-17 0l-56-56a12 12 0 1 1 17-17L96 183 215.51 63.51a12 12 0 0 1 17 17Z" />
                                    </svg>
                                  </>
                                ) : null}
                              </span>
                              <span>
                                {v.L.nhTitleLater}
                              </span>
                            </label>
                          </div>
                          {v.nhPeriodOn ? (
                            <>
                              <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                                <span style={sx("font-size:13px;font-weight:500;color:var(--color-neutral-300)")}>
                                  {v.L.nhTurn}
                                </span>
                                {" "}
                                <div style={sx("display:flex;flex-wrap:wrap;gap:6px")}>
                                  {(v.nhPeriods || []).map((p, __i0) => (
                                    <Fragment key={__i0}>
                                      <H tag="button" type="button" onClick={p.pick} style={sx(`font:inherit;font-size:13px;padding:5px 14px;white-space:nowrap;flex:none;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                                        {p.label}
                                      </H>
                                    </Fragment>
                                  ))}
                                </div>
                              </div>
                            </>
                          ) : null}
                          {v.nhIsStranger ? (
                            <>
                              <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                                <span style={sx("font-size:13px;font-weight:500;color:var(--color-neutral-300)")}>
                                  {v.L.nhLangQ}
                                </span>
                                {" "}
                                <div style={sx("display:flex;flex-wrap:wrap;gap:8px")}>
                                  {" "}
                                  {(v.nhLangs || []).map((p, __i0) => (
                                    <Fragment key={__i0}>
                                      {" "}
                                      <H tag="button" type="button" onClick={p.pick} style={sx(`font:inherit;font-size:13px;padding:5px 14px;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bgS};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                                        {p.label}
                                      </H>
                                      {" "}
                                    </Fragment>
                                  ))}
                                  {" "}
                                </div>
                              </div>
                            </>
                          ) : null}
                        </div>
                      </>
                    ) : null}
                    {v.nhChosen ? (
                      <>
                        <div style={sx("position:sticky;bottom:calc(-1 * var(--space-4));margin:0 calc(-1 * var(--space-4)) calc(-1 * var(--space-4));padding:10px var(--space-4) var(--space-4);background:var(--color-surface);border-top:1px solid var(--color-divider);display:flex;flex-direction:column;gap:8px")}>
                          {" "}
                          <H tag="button" type="button" onClick={v.submitNew} disabled={v.nhCtaOff} style={sx(`opacity:${v.nhCtaOp};cursor:${v.nhCtaCur};font:inherit;width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;-webkit-font-smoothing:antialiased;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)`)} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translate3d(0,-1px,0)")} sActive={sx("background:var(--color-accent-200);transform:translate3d(0,0,0)")}>
                            {v.nhPen ? (
                              <>
                                <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor">
                                  <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                                </svg>
                              </>
                            ) : null}
                            <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                              {v.nhCta}
                            </span>
                          </H>
                          {" "}
                          <div style={sx(`min-height:${v.nhFootH};font-size:13px;line-height:20px;color:var(--color-neutral-400);text-align:center;text-wrap:pretty`)}>
                            {v.nhFoot}
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>
                </>
              ) : null}
              {v.nhSignup ? (
                <>
                  {v.nhAppleOff ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:10px;animation:tmsInR .34s cubic-bezier(.2,.7,.3,1) both")}>
                        {" "}
                        <button type="button" className="btn btn-ghost" onClick={v.nhSuBack} style={sx("align-self:flex-start;margin:-6px 0 -6px -8px;font-size:14px;display:inline-flex;align-items:center;gap:4px;padding:6px 10px 6px 4px")}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 18l-6-6 6-6" />
                          </svg>
                          {v.W.back}
                        </button>
                        {" "}
                        <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                          <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:28px;line-height:1.1;text-wrap:balance")}>
                            {v.vfSuHeadT}
                          </div>
                          <p style={sx("margin:0;font-size:14px;line-height:1.4;color:var(--color-neutral-300);text-wrap:pretty")}>
                            {v.vfSuLeadT}
                          </p>
                        </div>
                        <div style={sx("display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:12px;background:color-mix(in srgb, var(--color-text) 3.5%, transparent)")}>
                          {" "}
                          <H tag="input" type="text" autoComplete="given-name" value={v.wFirst} onChange={v.onWFirst} placeholder={v.W.phFirst} aria-label={v.W.phFirst} style={sx("font:inherit;font-size:15px;width:100%;box-sizing:border-box;padding:7px 10px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;box-shadow:none;transition:border-color .12s ease")} sFocus={sx("border-color:var(--color-neutral-500);outline:none;box-shadow:none")} />
                          {v.wErrFirst ? (
                            <>
                              <span style={sx("font-size:13px;color:var(--color-accent-300);margin-top:-2px")}>
                                {v.wErrFirstText}
                              </span>
                            </>
                          ) : null}
                          {" "}
                          <H tag="input" type="email" autoComplete="email" value={v.wEmail} onChange={v.onWEmail} placeholder={v.W.phEmail} aria-label={v.W.phEmail} style={sx("font:inherit;font-size:15px;width:100%;box-sizing:border-box;padding:7px 10px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;box-shadow:none;transition:border-color .12s ease")} sFocus={sx("border-color:var(--color-neutral-500);outline:none;box-shadow:none")} />
                          {v.wErrEmail ? (
                            <>
                              <span style={sx("font-size:13px;color:var(--color-accent-300);margin-top:-2px")}>
                                {v.wErrEmailText}
                              </span>
                            </>
                          ) : null}
                          {" "}
                          <div style={sx("position:relative")}>
                            <H tag="input" type={v.wPwShowType} autoComplete="new-password" value={v.wPw} onChange={v.onWPw} placeholder={v.W.phPassword} aria-label={v.W.phPassword} style={sx("font:inherit;font-size:15px;width:100%;box-sizing:border-box;padding:7px 10px;padding-right:42px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;box-shadow:none;transition:border-color .12s ease")} sFocus={sx("border-color:var(--color-neutral-500);outline:none;box-shadow:none")} />
                            <H tag="button" type="button" onClick={v.wPwToggle} aria-label={v.wPwShowLabel} title={v.wPwShowLabel} style={sx("position:absolute;right:2px;top:50%;transform:translateY(-50%);width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;background:none;border:0;border-radius:50%;color:var(--color-neutral-400);cursor:pointer")} sHover={sx("color:var(--color-text)")}>
                              {v.wPwShow ? (
                                <>
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M3 3l18 18" />
                                    <path d="M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.6 6.6C4.3 8 2.7 10.2 2 12c1 2.5 5 7 10 7a9.8 9.8 0 0 0 5.4-1.6" />
                                    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                                  </svg>
                                </>
                              ) : null}
                              {v.wPwShowNot ? (
                                <>
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                                    <circle cx="12" cy="12" r="3" />
                                  </svg>
                                </>
                              ) : null}
                            </H>
                          </div>
                          {" "}
                          <span style={sx("font-size:12px;color:var(--color-neutral-400);margin-top:-2px")}>
                            {v.W.pwMin}
                          </span>
                          {" "}
                        </div>
                        {v.socialOn ? (
                        <div style={sx("display:flex;flex-wrap:wrap;gap:8px")}>
                          <H tag="button" type="button" onClick={v.wSocialG} style={sx("flex:1;min-width:150px;font:inherit;font-size:14px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);cursor:pointer")} sHover={sx("border-color:var(--color-accent-500)")}>
                            {v.W.google}
                          </H>
                          <H tag="button" type="button" onClick={v.wSocialA} style={sx("flex:1;min-width:150px;font:inherit;font-size:14px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);cursor:pointer")} sHover={sx("border-color:var(--color-accent-500)")}>
                            {v.W.apple}
                          </H>
                        </div>
                        ) : null}
                        <div style={sx("display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:2px")}>
                          {" "}
                          <H tag="button" type="button" onClick={v.wFinish} style={sx("font:inherit;width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:var(--color-accent-200);transform:none")}>
                            <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                              {v.L.nhSuHead}
                            </span>
                          </H>
                          {" "}
                          <span style={sx("font-size:13px;color:var(--color-neutral-400)")}>
                            {v.W.have}{" "}·{" "}
                            <button type="button" onClick={v.nhSuLogin} style={sx("background:none;border:0;padding:0;font:inherit;color:var(--color-accent-300);cursor:pointer;text-decoration:underline")}>
                              {v.W.login}
                            </button>
                          </span>
                          {" "}
                          <span style={sx("font-size:12px;color:var(--color-neutral-500);text-align:center")}>
                            {v.W.agree}{" "}
                            <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:var(--color-neutral-400)")}>
                              {v.W.terms}
                            </a>
                            {" "}{v.W.agreeAnd}{" "}
                            <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:var(--color-neutral-400)")}>
                              {v.W.privacyPolicy}
                            </a>
                            .
                          </span>
                          {" "}
                        </div>
                      </div>
                    </>
                  ) : null}
                  {v.nhAppleOn ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:14px;animation:tmsInR .34s cubic-bezier(.2,.7,.3,1) both")}>
                        {" "}
                        <button type="button" className="btn btn-ghost" onClick={v.nhAppleBack} style={sx("align-self:flex-start;margin:-6px 0 -6px -8px;font-size:14px;display:inline-flex;align-items:center;gap:4px;padding:6px 10px 6px 4px")}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 18l-6-6 6-6" />
                          </svg>
                          {v.W.back}
                        </button>
                        {" "}
                        <div style={sx("display:flex;flex-direction:column;gap:6px")}>
                          {" "}
                          <span style={sx("align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid var(--color-divider);color:var(--color-neutral-400)")}>
                            <svg width="12" height="12" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                              <path d="M223.3 169.59a8.07 8.07 0 0 0-2.8-3.4C203.53 154.53 200 134.64 200 120c0-17.67 13.47-33.06 21.5-40.67a8 8 0 0 0 0-11.62C208.82 55.74 187.82 48 168 48a72.2 72.2 0 0 0-40 12.13a71.56 71.56 0 0 0-90.71 9.09A74.63 74.63 0 0 0 16 123.4a127.06 127.06 0 0 0 40.14 89.73A39.8 39.8 0 0 0 83.59 224h87.68a39.84 39.84 0 0 0 29.12-12.57a125 125 0 0 0 17.82-24.6c1.27-2.27 2.18-4.24 2.69-5.3a8 8 0 0 0 2.4-12ZM160 16a8 8 0 0 1 8-8h0a8 8 0 0 1 0 16a32 32 0 0 0-32 32a8 8 0 0 1-16 0a48.05 48.05 0 0 1 40-47.33Z" />
                            </svg>
                            {v.L.appleLinked}
                          </span>
                          {" "}
                          <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:28px;line-height:1.1;text-wrap:balance")}>
                            {v.W.nameHead}
                          </div>
                          <p style={sx("margin:0;font-size:14px;line-height:1.4;color:var(--color-neutral-300);text-wrap:pretty")}>
                            {v.W.nameLead}
                          </p>
                        </div>
                        {" "}
                        <H tag="input" type="text" autoComplete="given-name" autoFocus={true} value={v.wNameVal} onChange={v.onWName} onKeyDown={v.wNameEnter} placeholder={v.W.phFirst} aria-label={v.W.phFirst} style={sx("font:inherit;font-size:17px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none")} sFocus={sx("border-color:var(--color-accent-500)")} />
                        {" "}
                        <div style={sx("display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:4px")}>
                          {" "}
                          <H tag="button" type="button" onClick={v.wNameGo} style={sx(`font:inherit;width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);cursor:pointer;opacity:${v.wNameOp};transition:background .2s ease, opacity .2s`)} sHover={sx("background:var(--color-accent-300)")}>
                            <span style={sx("font-family:'IM Fell English',serif;font-size:19px;line-height:1")}>
                              {v.W.nameGo}
                            </span>
                          </H>
                          {" "}
                          <span style={sx("font-size:12px;color:var(--color-neutral-500);text-align:center")}>
                            {v.W.agree}{" "}
                            <a href={v.lgTerms} target="_blank" rel="noopener" style={sx("color:var(--color-neutral-400)")}>
                              {v.W.terms}
                            </a>
                            {" "}{v.W.agreeAnd}{" "}
                            <a href={v.lgPrivacy} target="_blank" rel="noopener" style={sx("color:var(--color-neutral-400)")}>
                              {v.W.privacyPolicy}
                            </a>
                            .
                          </span>
                          {" "}
                        </div>
                      </div>
                    </>
                  ) : null}
                </>
              ) : null}
              {v.nhShare ? (
                <>
                  <div style={sx(`flex:1;display:flex;flex-direction:column;gap:18px;animation:${v.nhShAnim}`)}>
                    {" "}
                    {v.fdShowBack ? (
                      <>
                        <button type="button" className="btn btn-ghost" onClick={v.fdBack} style={sx("align-self:flex-start;margin:-6px 0 -10px -8px;font-size:14px;display:inline-flex;align-items:center;gap:4px;padding:6px 10px 6px 4px")}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 18l-6-6 6-6" />
                          </svg>
                          {v.nhShBackLabel}
                        </button>
                      </>
                    ) : null}
                    {" "}
                    <div style={sx(`font-family:'IM Fell English',Georgia,serif;font-size:28px;line-height:1.1;text-wrap:balance;padding-left:${v.fdHeadPad};padding-right:${v.fdHeadPadR}`)}>
                      {v.fdHead}
                    </div>
                    {v.fdWith ? (
                      <>
                        <div style={sx("flex:1;display:flex;flex-direction:column;gap:16px")}>
                          {" "}
                          <label style={sx("display:flex;flex-direction:column;gap:6px")}>
                            <span style={sx("font-size:15px;line-height:1.5;color:var(--color-neutral-300);text-wrap:pretty;margin-bottom:2px")}>
                              {v.fdIntroName}
                            </span>
                            <H tag="input" type="text" autoComplete="off" value={v.fdPartner} onChange={v.onFdPartner} placeholder={v.fdIntroNamePh} style={sx("font:inherit;font-size:17px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none")} sFocus={sx("border-color:var(--color-accent-500)")} />
                          </label>
                          {" "}
                        </div>
                        {" "}
                        <H tag="button" type="button" onClick={v.fdWithGo} disabled={v.fdWithOff} style={sx(`font:inherit;opacity:${v.fdWithOp};width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease`)} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                          <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                            {v.fdIntroGoLabel}
                          </span>
                        </H>
                        {" "}
                      </>
                    ) : null}
                    {" "}
                    {v.fdIntro ? (
                      <>
                        <div style={sx("flex:1;display:flex;flex-direction:column;gap:16px")}>
                          {" "}
                          <label style={sx("flex:1;display:flex;flex-direction:column;gap:6px")}>
                            <H tag="textarea" value={v.fdOpening} onChange={v.onFdOpening} onKeyDown={v.fdOpeningKey} placeholder={v.fdIntroStartPh} style={sx("font:inherit;font-size:17px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;flex:1;min-height:150px;resize:none;line-height:1.58;tab-size:4;text-align:justify;hyphens:auto")} lang="fr" sFocus={sx("border-color:var(--color-accent-500)")} />
                          </label>
                          {" "}
                          <H tag="button" type="button" onClick={v.fdIdeas} style={sx("align-self:flex-start;white-space:nowrap;flex:none;height:28px;box-sizing:border-box;display:inline-flex;align-items:center;gap:7px;padding:0 12px 0 10px;border:1px solid var(--color-neutral-700);border-radius:999px;background:transparent;font:inherit;font-size:12.5px;line-height:1;color:var(--color-neutral-400);cursor:pointer;transition:color .2s,border-color .2s,background .2s;margin-top:-6px")} sHover={sx("color:var(--color-text);border-color:var(--color-accent);background:var(--color-accent-900)")} sActive={sx("color:var(--color-accent-200);border-color:var(--color-accent-400)")}>
                            <svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M88 232h80" />
                              <path d="M78.7 167A79.5 79.5 0 0 1 48 104.5C47.8 61.1 82.7 25 126.1 24a80 80 0 0 1 51.3 143A24.3 24.3 0 0 0 168 186v6a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8v-6a24.1 24.1 0 0 0-9.3-19z" />
                            </svg>
                            {v.L.suggestLink}
                          </H>
                          {" "}
                        </div>
                        {" "}
                        <H tag="button" type="button" onClick={v.fdIntroGo} style={sx("font:inherit;width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease")} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                          <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                            {v.fdCreateLabel}
                          </span>
                        </H>
                        {" "}
                      </>
                    ) : null}
                    {" "}
                    {v.fdLocked ? (
                      <>
                        <div style={sx("flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px")}>
                          {" "}
                          <svg aria-hidden="true" style={sx("display:block;width:100%;max-width:140px;height:auto;flex:none")} viewBox="42 16 116 82" fill="none" strokeLinecap="round" strokeLinejoin="round">
                            <defs>
                              <linearGradient id="tmsMaa" x1="0" y1="94" x2="0" y2="53.5" gradientUnits="userSpaceOnUse">
                                <stop offset="0" stopColor="oklch(0.480 0.153 275)" />
                                <stop offset=".55" stopColor="oklch(0.480 0.153 275)" stopOpacity=".7" />
                                <stop offset="1" stopColor="oklch(0.480 0.153 275)" stopOpacity="0" />
                              </linearGradient>
                              <linearGradient id="tmsMab" x1="0" y1="94" x2="0" y2="53.5" gradientUnits="userSpaceOnUse">
                                <stop offset="0" stopColor="oklch(0.600 0.160 245)" />
                                <stop offset=".55" stopColor="oklch(0.600 0.160 245)" stopOpacity=".7" />
                                <stop offset="1" stopColor="oklch(0.600 0.160 245)" stopOpacity="0" />
                              </linearGradient>
                            </defs>
                            <path d="M88.28 94.39L89.25 93.81L90.23 93.25L91.21 92.71L92.19 92.18L93.18 91.67L94.16 91.17L95.15 90.67L96.12 90.19L97.09 89.72L98.03 89.23L98.93 88.69L99.81 88.16L100.68 87.64L101.53 87.14L102.37 86.64L103.18 86.15L103.97 85.67L104.73 85.20L105.47 84.74L106.18 84.29L106.87 83.84L107.52 83.40L108.14 82.97L108.73 82.54L109.28 82.12L109.80 81.70L110.29 81.29L110.74 80.88L111.15 80.47L111.53 80.06L111.87 79.65L112.18 79.24L112.44 78.83L112.67 78.40L112.85 77.98L112.99 77.54L113.08 77.10L113.11 76.66L113.10 76.22L113.03 75.79L112.90 75.37L112.74 74.97L112.53 74.60L112.29 74.24L112.02 73.90L111.71 73.58L111.38 73.27L111.03 72.98L110.65 72.69L110.25 72.42L109.83 72.15L109.39 71.89L108.93 71.64L108.46 71.39L107.97 71.15L107.46 70.91L106.94 70.68L106.41 70.45L105.87 70.23L105.32 70.01L104.77 69.79L104.21 69.58L103.65 69.37L103.08 69.17L102.52 68.96L101.96 68.77L101.40 68.57L100.84 68.38L100.29 68.18L99.75 68.00L99.22 67.81L98.71 67.63L98.20 67.45L97.71 67.27L97.23 67.10L96.77 66.93L96.33 66.76L95.90 66.59L95.50 66.43L95.12 66.27L94.76 66.11L94.43 65.96L94.12 65.81L93.84 65.66L93.58 65.52L93.35 65.38L93.15 65.25L92.98 65.12L92.84 65.01L92.73 64.91L92.65 64.82L92.60 64.75L92.57 64.70L92.56 64.67L92.55 64.66L92.55 64.65L92.55 64.63L92.56 64.60L92.59 64.55L92.64 64.47L92.72 64.39L92.83 64.29L92.97 64.18L93.13 64.07L93.32 63.96L93.53 63.84L93.77 63.72L94.02 63.60L94.30 63.48L94.59 63.37L94.90 63.25L95.22 63.13L95.55 63.01L95.90 62.90L96.26 62.78L96.63 62.67L97.01 62.55L97.39 62.44L97.78 62.33L98.17 62.22L98.57 62.11L98.97 62.00L99.36 61.89L99.76 61.78L100.15 61.68L100.55 61.57L100.93 61.47L101.31 61.36L101.69 61.26L102.06 61.16L102.41 61.06L102.76 60.96L103.10 60.86L103.42 60.76L103.74 60.66L104.04 60.56L104.32 60.47L104.60 60.37L104.85 60.27L105.10 60.18L105.32 60.08L105.53 59.98L105.73 59.88L105.91 59.78L106.08 59.68L106.23 59.57L106.37 59.45L106.49 59.31L106.60 59.16L106.69 58.99L106.74 58.79L106.75 58.57L106.70 58.37L106.62 58.19L106.51 58.04L106.39 57.91L106.25 57.80L106.11 57.70L105.95 57.61L105.78 57.52L105.60 57.44L105.41 57.36L105.20 57.28L104.99 57.21L104.76 57.14L104.52 57.06L104.27 56.99L104.01 56.92L103.74 56.85L103.46 56.78L103.17 56.72L102.88 56.65L102.58 56.58L102.28 56.52L101.97 56.45L101.66 56.39L101.35 56.32L101.04 56.26L100.72 56.20L100.41 56.13L100.10 56.07L99.79 56.01L99.49 55.95L99.19 55.89L98.89 55.83L98.60 55.77L98.32 55.71L98.05 55.65L97.79 55.60L97.53 55.54L97.29 55.48L97.05 55.43L96.83 55.37L96.62 55.32L96.43 55.26L96.25 55.21L96.08 55.16L95.93 55.11L95.80 55.06L95.69 55.01L95.59 54.97L95.51 54.93L95.46 54.89L95.42 54.87L95.41 54.86L95.43 54.88L95.44 54.94L95.45 55.01L95.44 55.09L95.41 55.13L95.40 55.15L95.41 55.14L95.45 55.11L95.50 55.08L95.58 55.04L95.67 54.99L95.78 54.95L95.91 54.90L96.05 54.86L96.20 54.81L96.37 54.76L96.55 54.72L96.74 54.67L96.93 54.62L97.14 54.57L97.36 54.53L97.58 54.48L97.82 54.43L98.05 54.39L98.29 54.34L98.54 54.30L98.79 54.25L99.04 54.20L99.30 54.16L99.55 54.11L99.81 54.07L100.07 54.03L100.32 53.98L100.57 53.94L100.82 53.89L100.68 53.11L100.44 53.15L100.18 53.19L99.93 53.23L99.68 53.27L99.42 53.31L99.16 53.36L98.90 53.40L98.65 53.44L98.40 53.49L98.15 53.53L97.90 53.57L97.66 53.62L97.42 53.66L97.19 53.71L96.97 53.75L96.75 53.80L96.54 53.85L96.34 53.89L96.15 53.94L95.97 53.99L95.80 54.04L95.63 54.09L95.48 54.14L95.34 54.19L95.21 54.25L95.08 54.31L94.97 54.38L94.86 54.45L94.76 54.54L94.67 54.66L94.60 54.81L94.56 54.99L94.58 55.17L94.65 55.33L94.73 55.45L94.83 55.55L94.94 55.64L95.05 55.71L95.18 55.78L95.31 55.85L95.46 55.91L95.62 55.97L95.79 56.03L95.97 56.09L96.17 56.16L96.37 56.22L96.59 56.28L96.82 56.34L97.06 56.40L97.31 56.46L97.57 56.52L97.84 56.59L98.12 56.65L98.40 56.71L98.69 56.77L98.99 56.84L99.29 56.90L99.60 56.97L99.90 57.03L100.21 57.10L100.53 57.16L100.84 57.23L101.15 57.30L101.46 57.36L101.76 57.43L102.06 57.50L102.36 57.57L102.65 57.64L102.93 57.71L103.21 57.78L103.48 57.85L103.74 57.92L103.98 57.99L104.22 58.06L104.44 58.13L104.64 58.20L104.84 58.27L105.01 58.34L105.17 58.41L105.31 58.48L105.43 58.54L105.52 58.60L105.60 58.66L105.64 58.70L105.67 58.73L105.67 58.73L105.66 58.71L105.65 58.67L105.65 58.62L105.65 58.58L105.66 58.57L105.64 58.58L105.61 58.62L105.54 58.66L105.45 58.72L105.34 58.79L105.20 58.86L105.04 58.94L104.86 59.02L104.66 59.10L104.44 59.18L104.20 59.26L103.95 59.35L103.67 59.44L103.38 59.52L103.08 59.61L102.76 59.70L102.43 59.80L102.09 59.89L101.74 59.98L101.37 60.08L101.00 60.17L100.62 60.27L100.23 60.37L99.84 60.47L99.44 60.57L99.04 60.67L98.64 60.77L98.24 60.88L97.84 60.98L97.44 61.09L97.04 61.20L96.65 61.30L96.26 61.41L95.88 61.53L95.50 61.64L95.14 61.75L94.78 61.87L94.44 61.99L94.11 62.11L93.79 62.23L93.48 62.35L93.19 62.48L92.91 62.61L92.65 62.75L92.40 62.89L92.17 63.03L91.96 63.19L91.76 63.35L91.58 63.53L91.42 63.72L91.28 63.94L91.18 64.18L91.11 64.44L91.09 64.71L91.12 64.98L91.20 65.24L91.31 65.49L91.45 65.71L91.62 65.92L91.81 66.12L92.02 66.31L92.25 66.49L92.50 66.67L92.78 66.85L93.08 67.02L93.39 67.20L93.73 67.38L94.09 67.55L94.47 67.73L94.87 67.91L95.29 68.09L95.72 68.27L96.17 68.46L96.64 68.64L97.12 68.83L97.62 69.02L98.13 69.21L98.65 69.41L99.18 69.60L99.71 69.80L100.26 70.00L100.81 70.21L101.36 70.41L101.91 70.62L102.46 70.83L103.01 71.05L103.56 71.26L104.10 71.48L104.63 71.70L105.16 71.93L105.67 72.15L106.17 72.38L106.66 72.62L107.12 72.85L107.57 73.09L108.00 73.32L108.41 73.56L108.79 73.80L109.14 74.04L109.47 74.28L109.76 74.52L110.02 74.76L110.25 74.99L110.45 75.22L110.61 75.44L110.74 75.65L110.83 75.85L110.90 76.04L110.94 76.21L110.95 76.39L110.95 76.56L110.92 76.75L110.86 76.94L110.78 77.15L110.67 77.39L110.52 77.64L110.32 77.90L110.09 78.19L109.82 78.49L109.50 78.80L109.14 79.12L108.74 79.46L108.30 79.81L107.81 80.17L107.29 80.54L106.73 80.92L106.13 81.31L105.50 81.71L104.83 82.11L104.12 82.53L103.39 82.96L102.63 83.40L101.83 83.85L101.02 84.31L100.17 84.78L99.31 85.26L98.42 85.75L97.52 86.26L96.60 86.77L95.69 87.35L94.80 87.99L93.91 88.64L93.01 89.30L92.11 89.98L91.21 90.67L90.32 91.38L89.44 92.11L88.57 92.85L87.72 93.61Z" fill="url(#tmsMaa)" />
                            <path d="M112.28 93.61L111.43 92.85L110.56 92.11L109.68 91.38L108.79 90.67L107.89 89.98L106.99 89.30L106.09 88.64L105.20 87.99L104.31 87.35L103.40 86.77L102.48 86.26L101.58 85.75L100.69 85.26L99.83 84.78L98.98 84.31L98.17 83.85L97.37 83.40L96.61 82.96L95.88 82.53L95.17 82.11L94.50 81.71L93.87 81.31L93.27 80.92L92.71 80.54L92.19 80.17L91.70 79.81L91.26 79.46L90.86 79.12L90.50 78.80L90.18 78.49L89.91 78.19L89.68 77.90L89.48 77.64L89.33 77.39L89.22 77.15L89.14 76.94L89.08 76.75L89.05 76.56L89.05 76.39L89.06 76.21L89.10 76.04L89.17 75.85L89.26 75.65L89.39 75.44L89.55 75.22L89.75 74.99L89.98 74.76L90.24 74.52L90.53 74.28L90.86 74.04L91.21 73.80L91.59 73.56L92.00 73.32L92.43 73.09L92.88 72.85L93.34 72.62L93.83 72.38L94.33 72.15L94.84 71.93L95.37 71.70L95.90 71.48L96.44 71.26L96.99 71.05L97.54 70.83L98.09 70.62L98.64 70.41L99.19 70.21L99.74 70.00L100.29 69.80L100.82 69.60L101.35 69.41L101.87 69.21L102.38 69.02L102.88 68.83L103.36 68.64L103.83 68.46L104.28 68.27L104.71 68.09L105.13 67.91L105.53 67.73L105.91 67.55L106.27 67.38L106.61 67.20L106.92 67.02L107.22 66.85L107.50 66.67L107.75 66.49L107.98 66.31L108.19 66.12L108.38 65.92L108.55 65.71L108.69 65.49L108.80 65.24L108.88 64.98L108.91 64.71L108.89 64.44L108.82 64.18L108.72 63.94L108.58 63.72L108.42 63.53L108.24 63.35L108.04 63.19L107.83 63.03L107.60 62.89L107.35 62.75L107.09 62.61L106.81 62.48L106.52 62.35L106.21 62.23L105.89 62.11L105.56 61.99L105.22 61.87L104.86 61.75L104.50 61.64L104.12 61.53L103.74 61.41L103.35 61.30L102.96 61.20L102.56 61.09L102.16 60.98L101.76 60.88L101.36 60.77L100.96 60.67L100.56 60.57L100.16 60.47L99.77 60.37L99.38 60.27L99.00 60.17L98.63 60.08L98.26 59.98L97.91 59.89L97.57 59.80L97.24 59.70L96.92 59.61L96.62 59.52L96.33 59.44L96.05 59.35L95.80 59.26L95.56 59.18L95.34 59.10L95.14 59.02L94.96 58.94L94.80 58.86L94.66 58.79L94.55 58.72L94.46 58.66L94.39 58.62L94.36 58.58L94.34 58.57L94.35 58.58L94.35 58.62L94.35 58.67L94.34 58.71L94.33 58.73L94.33 58.73L94.36 58.70L94.40 58.66L94.48 58.60L94.57 58.54L94.69 58.48L94.83 58.41L94.99 58.34L95.16 58.27L95.36 58.20L95.56 58.13L95.78 58.06L96.02 57.99L96.26 57.92L96.52 57.85L96.79 57.78L97.07 57.71L97.35 57.64L97.64 57.57L97.94 57.50L98.24 57.43L98.54 57.36L98.85 57.30L99.16 57.23L99.47 57.16L99.79 57.10L100.10 57.03L100.40 56.97L100.71 56.90L101.01 56.84L101.31 56.77L101.60 56.71L101.88 56.65L102.16 56.59L102.43 56.52L102.69 56.46L102.94 56.40L103.18 56.34L103.41 56.28L103.63 56.22L103.83 56.16L104.03 56.09L104.21 56.03L104.38 55.97L104.54 55.91L104.69 55.85L104.82 55.78L104.95 55.71L105.06 55.64L105.17 55.55L105.27 55.45L105.35 55.33L105.42 55.17L105.44 54.99L105.40 54.81L105.33 54.66L105.24 54.54L105.14 54.45L105.03 54.38L104.92 54.31L104.79 54.25L104.66 54.19L104.52 54.14L104.37 54.09L104.20 54.04L104.03 53.99L103.85 53.94L103.66 53.89L103.46 53.85L103.25 53.80L103.03 53.75L102.81 53.71L102.58 53.66L102.34 53.62L102.10 53.57L101.85 53.53L101.60 53.49L101.35 53.44L101.10 53.40L100.84 53.36L100.58 53.31L100.32 53.27L100.07 53.23L99.82 53.19L99.56 53.15L99.32 53.11L99.18 53.89L99.43 53.94L99.68 53.98L99.93 54.03L100.19 54.07L100.45 54.11L100.70 54.16L100.96 54.20L101.21 54.25L101.46 54.30L101.71 54.34L101.95 54.39L102.18 54.43L102.42 54.48L102.64 54.53L102.86 54.57L103.07 54.62L103.26 54.67L103.45 54.72L103.63 54.76L103.80 54.81L103.95 54.86L104.09 54.90L104.22 54.95L104.33 54.99L104.42 55.04L104.50 55.08L104.55 55.11L104.59 55.14L104.60 55.15L104.59 55.13L104.56 55.09L104.55 55.01L104.56 54.94L104.57 54.88L104.59 54.86L104.58 54.87L104.54 54.89L104.49 54.93L104.41 54.97L104.31 55.01L104.20 55.06L104.07 55.11L103.92 55.16L103.75 55.21L103.57 55.26L103.38 55.32L103.17 55.37L102.95 55.43L102.71 55.48L102.47 55.54L102.21 55.60L101.95 55.65L101.68 55.71L101.40 55.77L101.11 55.83L100.81 55.89L100.51 55.95L100.21 56.01L99.90 56.07L99.59 56.13L99.28 56.20L98.96 56.26L98.65 56.32L98.34 56.39L98.03 56.45L97.72 56.52L97.42 56.58L97.12 56.65L96.83 56.72L96.54 56.78L96.26 56.85L95.99 56.92L95.73 56.99L95.48 57.06L95.24 57.14L95.01 57.21L94.80 57.28L94.59 57.36L94.40 57.44L94.22 57.52L94.05 57.61L93.89 57.70L93.75 57.80L93.61 57.91L93.49 58.04L93.38 58.19L93.30 58.37L93.25 58.57L93.26 58.79L93.31 58.99L93.40 59.16L93.51 59.31L93.63 59.45L93.77 59.57L93.92 59.68L94.09 59.78L94.27 59.88L94.47 59.98L94.68 60.08L94.90 60.18L95.15 60.27L95.40 60.37L95.68 60.47L95.96 60.56L96.26 60.66L96.58 60.76L96.90 60.86L97.24 60.96L97.59 61.06L97.94 61.16L98.31 61.26L98.69 61.36L99.07 61.47L99.45 61.57L99.85 61.68L100.24 61.78L100.64 61.89L101.03 62.00L101.43 62.11L101.83 62.22L102.22 62.33L102.61 62.44L102.99 62.55L103.37 62.67L103.74 62.78L104.10 62.90L104.45 63.01L104.78 63.13L105.10 63.25L105.41 63.37L105.70 63.48L105.98 63.60L106.23 63.72L106.47 63.84L106.68 63.96L106.87 64.07L107.03 64.18L107.17 64.29L107.28 64.39L107.36 64.47L107.41 64.55L107.44 64.60L107.45 64.63L107.45 64.65L107.45 64.66L107.44 64.67L107.43 64.70L107.40 64.75L107.35 64.82L107.27 64.91L107.16 65.01L107.02 65.12L106.85 65.25L106.65 65.38L106.42 65.52L106.16 65.66L105.88 65.81L105.57 65.96L105.24 66.11L104.88 66.27L104.50 66.43L104.10 66.59L103.67 66.76L103.23 66.93L102.77 67.10L102.29 67.27L101.80 67.45L101.29 67.63L100.78 67.81L100.25 68.00L99.71 68.18L99.16 68.38L98.60 68.57L98.04 68.77L97.48 68.96L96.92 69.17L96.35 69.37L95.79 69.58L95.23 69.79L94.68 70.01L94.13 70.23L93.59 70.45L93.06 70.68L92.54 70.91L92.03 71.15L91.54 71.39L91.07 71.64L90.61 71.89L90.17 72.15L89.75 72.42L89.35 72.69L88.97 72.98L88.62 73.27L88.29 73.58L87.98 73.90L87.71 74.24L87.47 74.60L87.26 74.97L87.10 75.37L86.97 75.79L86.90 76.22L86.89 76.66L86.92 77.10L87.01 77.54L87.15 77.98L87.33 78.40L87.56 78.83L87.82 79.24L88.13 79.65L88.47 80.06L88.85 80.47L89.26 80.88L89.71 81.29L90.20 81.70L90.72 82.12L91.27 82.54L91.86 82.97L92.48 83.40L93.13 83.84L93.82 84.29L94.53 84.74L95.27 85.20L96.03 85.67L96.82 86.15L97.63 86.64L98.47 87.14L99.32 87.64L100.19 88.16L101.07 88.69L101.97 89.23L102.91 89.72L103.88 90.19L104.85 90.67L105.84 91.17L106.82 91.67L107.81 92.18L108.79 92.71L109.77 93.25L110.75 93.81L111.72 94.39Z" fill="url(#tmsMab)" />
                            <g transform="translate(0 0) rotate(18 88 94)">
                              <g transform="translate(98.8 28) scale(-0.3 .3)" stroke="oklch(0.480 0.153 275)" strokeWidth="8" fill="#fffdf8">
                                <path d="M60 196c0-80 60-148 148-160-4 92-72 156-148 160z" />
                                <path d="M60 196l-24 24" />
                                <path d="M60 196l92-92" />
                              </g>
                            </g>
                            <g transform="translate(0 0) rotate(-18 112 94)">
                              <g transform="translate(101.2 28) scale(0.3 .3)" stroke="oklch(0.600 0.160 245)" strokeWidth="8" fill="#fffdf8">
                                <path d="M60 196c0-80 60-148 148-160-4 92-72 156-148 160z" />
                                <path d="M60 196l-24 24" />
                                <path d="M60 196l92-92" />
                              </g>
                            </g>
                          </svg>
                          {" "}
                          <p style={sx("margin:0;max-width:34ch;font-size:15px;line-height:1.45;color:var(--color-neutral-300);text-wrap:pretty")}>
                            {v.L.nhShLead}
                          </p>
                          <div style={sx("align-self:stretch;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface)")}>
                            {" "}
                            <span style={sx("flex:1;min-width:0;font-size:15px;color:var(--color-text);user-select:all;overflow-wrap:anywhere;word-break:break-all;line-height:1.35")}>
                              {v.nhShLink}
                            </span>
                            {" "}
                            <H tag="button" type="button" onClick={v.nhShCopy} style={sx("flex:none;white-space:nowrap;font:inherit;font-size:14px;min-height:36px;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border-radius:999px;border:1px solid var(--color-accent-500);background:transparent;color:var(--color-accent-200);cursor:pointer;transition:background .12s ease")} sHover={sx("background:var(--color-accent-900)")}>
                              <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                                <path d="M216 32H88a8 8 0 0 0-8 8v40H40a8 8 0 0 0-8 8v128a8 8 0 0 0 8 8h128a8 8 0 0 0 8-8v-40h40a8 8 0 0 0 8-8V40a8 8 0 0 0-8-8Zm-56 176H48V96h112Zm48-48h-32V88a8 8 0 0 0-8-8H96V48h112Z" />
                              </svg>
                              {v.nhShCopyLabel}
                            </H>
                            {" "}
                          </div>
                          {" "}
                          <span style={sx("font-size:13px;line-height:1.4;color:var(--color-neutral-400);margin-top:-6px")}>
                            {v.L.nhShLater}
                          </span>
                          {" "}
                        </div>
                        {" "}
                        <H tag="button" type="button" onClick={v.nhShContinue} style={sx("font:inherit;width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);cursor:pointer;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1)")} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translateY(-1px)")} sActive={sx("background:var(--color-accent-200);transform:none")}>
                          <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                            <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                          </svg>
                          <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                            {v.L.nhShGo}
                          </span>
                        </H>
                        {" "}
                      </>
                    ) : null}
                    {" "}
                    <div aria-hidden="true" style={sx("height:4px")} />
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
      {v.dlgSequel ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box")}>
            <div className="dialog" role="dialog" aria-label={v.sqHead} onClick={v.stop} style={sx("gap:12px;display:flex;flex-direction:column;width:480px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow-y:auto;box-sizing:border-box")}>
              <div style={sx("display:flex;flex-direction:column;gap:6px")}>
                <div style={sx("font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent-300)")}>
                  {v.sqKicker}
                </div>
                <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:30px;line-height:1.1")}>
                  {v.sqHead}
                </div>
              </div>
              <div style={sx("display:flex;flex-direction:column;gap:8px")}>
                <div style={sx("font-size:13px;font-weight:500;color:var(--color-neutral-300)")}>
                  {v.L.yourCoauthor}
                </div>
                <div style={sx("display:flex;align-items:center;gap:10px;font-size:15px")}>
                  {" "}
                  <span style={sx("width:28px;height:28px;flex:none;border-radius:50%;background:var(--color-accent-800);color:var(--color-accent-200);display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:16px")}>
                    {v.sqInitial}
                  </span>
                  {v.sqWith}{" "}
                </div>
              </div>
              <div style={sx("display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb, var(--color-text) 3.5%, transparent)")}>
                <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                  <span style={sx("font-size:13px;font-weight:500;color:var(--color-neutral-300)")}>
                    {v.L.nhTitle}
                  </span>
                  {" "}
                  <H tag="input" type="text" value={v.sqTitle} onChange={v.onSqTitle} placeholder={v.L.nhTitlePh} style={sx("font:inherit;font-size:15px;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;box-shadow:none;transition:border-color .12s ease")} sFocus={sx("border-color:var(--color-neutral-500);outline:none;box-shadow:none")} />
                  <label style={sx("position:relative;display:flex;align-items:center;gap:8px;margin-top:4px;cursor:pointer;font-size:14px;color:var(--color-neutral-300)")}>
                    <input type="checkbox" checked={v.sqTitleLater} onChange={v.toggleSqTitleLater} style={sx("position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none")} />
                    <span aria-hidden="true" style={sx(`width:16px;height:16px;flex:none;box-sizing:border-box;border-radius:4px;border:1.5px solid ${v.sqTitleLaterB};background:${v.sqTitleLaterG};display:flex;align-items:center;justify-content:center;color:var(--color-surface);transition:background .12s ease, border-color .12s ease`)}>
                      {v.sqTitleLater ? (
                        <>
                          <svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor">
                            <path d="M232.49 80.49l-128 128a12 12 0 0 1-17 0l-56-56a12 12 0 1 1 17-17L96 183 215.51 63.51a12 12 0 0 1 17 17Z" />
                          </svg>
                        </>
                      ) : null}
                    </span>
                    <span>
                      {v.L.nhTitleLater}
                    </span>
                  </label>
                  {" "}
                </div>
                <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                  <span style={sx("font-size:13px;font-weight:500;color:var(--color-neutral-300)")}>
                    {v.L.nhTurn}
                  </span>
                  {" "}
                  <div style={sx("display:flex;flex-wrap:wrap;gap:6px")}>
                    {(v.sqPeriods || []).map((p, __i0) => (
                      <Fragment key={__i0}>
                        <H tag="button" type="button" onClick={p.pick} style={sx(`font:inherit;font-size:13px;padding:5px 14px;white-space:nowrap;flex:none;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                          {p.label}
                        </H>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </div>
              <div style={sx("position:sticky;bottom:calc(-1 * var(--space-4));margin:0 calc(-1 * var(--space-4)) calc(-1 * var(--space-4));padding:10px var(--space-4) var(--space-4);background:var(--color-surface);border-top:1px solid var(--color-divider);display:flex;flex-direction:column;gap:8px")}>
                {" "}
                <H tag="button" type="button" onClick={v.submitSequel} disabled={v.sqCtaOff} style={sx(`opacity:${v.sqCtaOp};cursor:${v.sqCtaCur};font:inherit;width:100%;min-height:48px;display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);transform:translate3d(0,0,0);backface-visibility:hidden;will-change:transform;-webkit-font-smoothing:antialiased;transition:background .2s ease, box-shadow .2s ease, transform .2s cubic-bezier(.2,.7,.3,1), opacity .2s ease`)} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26);transform:translate3d(0,-1px,0)")} sActive={sx("background:var(--color-accent-200);transform:translate3d(0,0,0)")}>
                  <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor">
                    <path d="M227.31 73.37 182.63 28.68a16 16 0 0 0-22.63 0L36.69 152A15.86 15.86 0 0 0 32 163.31V208a16 16 0 0 0 16 16h44.69a15.86 15.86 0 0 0 11.31-4.69L227.31 96a16 16 0 0 0 0-22.63ZM92.69 208H48v-44.69l88-88L180.69 120ZM192 108.68 147.31 64l24-24L216 84.68Z" />
                  </svg>
                  <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                    {v.sqCta}
                  </span>
                </H>
                {" "}
                <div style={sx("font-size:13px;line-height:20px;color:var(--color-neutral-400);text-align:center;text-wrap:pretty")}>
                  {v.sqFoot}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgPay ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label="Pay" onClick={v.stop}>
              <div className="dialog-title">
                {v.payTitle}
              </div>
              <div style={sx("display:flex;justify-content:space-between;gap:12px;font-size:14px")}>
                <span>
                  {v.payItem}
                </span>
                <span style={sx("font-feature-settings:'tnum' 1")}>
                  {v.payPrice}
                </span>
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.payNote}
              </p>
              <div className="card" style={sx("flex-direction:row;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;font-size:13px;background:var(--color-bg)")}>
                <span>
                  {v.L.visa}
                </span>
                <button type="button" className="btn btn-ghost" style={sx("font-size:13px")}>
                  {v.L.change}
                </button>
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-secondary" onClick={v.closeDialog}>
                  {v.L.notNow}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.pay}>
                  {v.L.pay10}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgVfBuy ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.vfBuyAria} onClick={v.stop} style={sx("gap:14px;display:flex;flex-direction:column;width:440px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow-y:auto;box-sizing:border-box;animation:tms-rise .25s ease-out")}>
              {v.vfBuy1 ? (
                <>
                  <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:30px;line-height:1.1;text-wrap:balance")}>
                    {v.L.vfBuyHead}
                  </div>
                  {v.vfBuyShowWho ? (
                    <>
                      <div style={sx("display:flex;flex-direction:column;gap:10px")}>
                        <div style={sx("font-size:16px;font-weight:500;text-wrap:pretty")}>
                          {v.L.vfWhoHead}
                        </div>
                        <div style={sx("display:flex;flex-wrap:wrap;gap:8px")}>
                          <H tag="button" type="button" onClick={v.vfWhoNew} aria-pressed={v.vfWhoNewOn} style={sx(`font:inherit;font-size:14px;display:flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;border:1.5px solid ${v.vfWhoNewBd};background:${v.vfWhoNewBg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                            <span aria-hidden="true" style={sx("width:28px;height:28px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:16px;background:var(--color-accent-800);color:var(--color-accent)")}>
                              +
                            </span>
                            {v.L.vfWhoNewLabel}
                          </H>
                          {(v.vfWhoPast || []).map((p, __i0) => (
                            <Fragment key={__i0}>
                              <H tag="button" type="button" onClick={p.pick} aria-pressed={p.on} style={sx(`font:inherit;font-size:14px;display:flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                                <span aria-hidden="true" style={sx(`width:28px;height:28px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:16px;background:${p.avBg};color:${p.avFg}`)}>
                                  {p.initial}
                                </span>
                                {p.name}
                              </H>
                            </Fragment>
                          ))}
                        </div>
                        {v.vfWhoNewOn ? (
                          <>
                            <H tag="input" type="text" autoComplete="off" autoFocus={true} value={v.vfWhoName} onChange={v.onVfWhoName} placeholder={v.fdIntroNamePh} aria-label={v.L.vfWhoNamePh} style={sx("font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none")} sFocus={sx("border-color:var(--color-neutral-500)")} />
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                  <p style={sx("margin:0;font-size:15px;line-height:1.5;color:var(--color-neutral-300);text-wrap:pretty")}>
                    {v.L.vfBuyNote}
                  </p>
                  {" "}
                  <H tag="button" type="button" onClick={v.vfBuyNext} disabled={v.vfBuyOff} style={sx(`font:inherit;opacity:${v.vfBuyOp};cursor:${v.vfBuyCur};width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);transition:background .2s ease, box-shadow .2s ease;cursor:pointer`)} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                    <span style={sx("display:inline-flex;align-items:baseline;gap:6px")}>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                        {v.L.vfBuyGoWord}
                      </span>
                      <span style={sx("font-size:16px;line-height:1;font-weight:500;font-feature-settings:'tnum' 1")}>
                        {v.L.vfBuyPrice}
                      </span>
                    </span>
                  </H>
                  {" "}
                  <button type="button" className="btn btn-ghost" onClick={v.closeDialog} style={sx("align-self:center;font-size:14px;margin-top:-8px")}>
                    {v.L.notNow}
                  </button>
                  {" "}
                </>
              ) : null}
              {" "}
              {v.vfBuy2 ? (
                <>
                  <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:30px;line-height:1.1;text-wrap:balance")}>
                    {v.L.vfSureHead}
                  </div>
                  {" "}
                  <H tag="button" type="button" onClick={v.vfBuyYes} style={sx("font:inherit;width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);transition:background .2s ease, box-shadow .2s ease;cursor:pointer")} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                    <span style={sx("display:inline-flex;align-items:baseline;gap:6px")}>
                      <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                        {v.L.vfSureYesWord}
                      </span>
                      <span style={sx("font-size:16px;line-height:1;font-weight:500;font-feature-settings:'tnum' 1")}>
                        {v.L.vfBuyPrice}
                      </span>
                    </span>
                  </H>
                  {" "}
                  <button type="button" className="btn btn-ghost" onClick={v.vfBuyBack} style={sx("align-self:center;font-size:14px;margin-top:-8px")}>
                    {v.L.vfSureNo}
                  </button>
                  {" "}
                </>
              ) : null}
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.dlgVfWho ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.vfWhoHead} onClick={v.stop} style={sx("gap:14px;display:flex;flex-direction:column;width:440px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow-y:auto;box-sizing:border-box;animation:tms-rise .25s ease-out")}>
              <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:30px;line-height:1.1;text-wrap:balance")}>
                {v.L.vfWhoHead}
              </div>
              <div style={sx("display:flex;flex-wrap:wrap;gap:8px")}>
                <H tag="button" type="button" onClick={v.vfWhoNew} aria-pressed={v.vfWhoNewOn} style={sx(`font:inherit;font-size:14px;display:flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;border:1.5px solid ${v.vfWhoNewBd};background:${v.vfWhoNewBg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                  <span aria-hidden="true" style={sx("width:28px;height:28px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:16px;background:var(--color-accent-800);color:var(--color-accent)")}>
                    +
                  </span>
                  {v.L.vfWhoNewLabel}
                </H>
                {(v.vfWhoPast || []).map((p, __i0) => (
                  <Fragment key={__i0}>
                    <H tag="button" type="button" onClick={p.pick} aria-pressed={p.on} style={sx(`font:inherit;font-size:14px;display:flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                      <span aria-hidden="true" style={sx(`width:28px;height:28px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'IM Fell English',serif;font-size:16px;background:${p.avBg};color:${p.avFg}`)}>
                        {p.initial}
                      </span>
                      {p.name}
                    </H>
                  </Fragment>
                ))}
              </div>
              {" "}
              {v.vfWhoNewOn ? (
                <>
                  <H tag="input" type="text" autoComplete="off" autoFocus={true} value={v.vfWhoName} onChange={v.onVfWhoName} placeholder={v.fdIntroNamePh} aria-label={v.L.vfWhoNamePh} style={sx("font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none")} sFocus={sx("border-color:var(--color-neutral-500)")} />
                </>
              ) : null}
              {" "}
              <H tag="button" type="button" onClick={v.vfWhoGo} disabled={v.vfWhoOff} style={sx(`font:inherit;width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);transition:background .2s ease, box-shadow .2s ease;opacity:${v.vfWhoOp};cursor:${v.vfWhoCur}`)} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                  {v.L.vfWhoGo}
                </span>
              </H>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.dlgVfVal ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.vfValHeadT} onClick={v.stop} style={sx("gap:14px;display:flex;flex-direction:column;width:440px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow-y:auto;box-sizing:border-box;animation:tms-rise .25s ease-out")}>
              <div style={sx("font-family:'IM Fell English',Georgia,serif;font-size:30px;line-height:1.1;text-wrap:balance")}>
                {v.vfValHeadT}
              </div>
              <div style={sx("display:flex;flex-direction:column;gap:12px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb, var(--color-text) 3.5%, transparent)")}>
                <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                  <span style={sx("font-size:14px;font-weight:500;color:var(--color-text)")}>
                    {v.L.vfPerLabel}
                  </span>
                  {" "}
                  <div style={sx("display:flex;flex-wrap:wrap;gap:6px")}>
                    {(v.vfPers || []).map((p, __i0) => (
                      <Fragment key={__i0}>
                        <H tag="button" type="button" onClick={p.pick} aria-pressed={p.on} style={sx(`font:inherit;font-size:13px;padding:5px 14px;white-space:nowrap;flex:none;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>
                          {p.label}
                        </H>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div style={sx("display:flex;flex-direction:column;gap:4px")}>
                  <span style={sx("font-size:14px;font-weight:500;color:var(--color-text)")}>
                    {v.L.vfTitleQ}
                  </span>
                  {" "}
                  <H tag="input" type="text" value={v.vfTitle} onChange={v.onVfTitle} placeholder={v.L.vfTitlePh2} style={sx("font:inherit;font-size:15px;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:var(--radius-md);border:1px solid var(--color-divider);background:var(--color-surface);color:var(--color-text);outline:none;box-shadow:none;transition:border-color .12s ease")} sFocus={sx("border-color:var(--color-neutral-500);outline:none;box-shadow:none")} />
                  <label style={sx("position:relative;display:flex;align-items:center;gap:8px;margin-top:4px;cursor:pointer;font-size:14px;color:var(--color-neutral-300)")}>
                    <input type="checkbox" checked={v.vfTitleLater} onChange={v.vfToggleTL} style={sx("position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none")} />
                    <span aria-hidden="true" style={sx(`width:16px;height:16px;flex:none;box-sizing:border-box;border-radius:4px;border:1.5px solid ${v.vfTLB};background:${v.vfTLG};display:flex;align-items:center;justify-content:center;color:var(--color-surface);transition:background .12s ease, border-color .12s ease`)}>
                      {v.vfTitleLater ? (
                        <>
                          <svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor">
                            <path d="M232.49 80.49l-128 128a12 12 0 0 1-17 0l-56-56a12 12 0 1 1 17-17L96 183 215.51 63.51a12 12 0 0 1 17 17Z" />
                          </svg>
                        </>
                      ) : null}
                    </span>
                    <span>
                      {v.L.vfTitleLaterQ}
                    </span>
                  </label>
                </div>
              </div>
              {" "}
              <H tag="button" type="button" onClick={v.vfValGo} disabled={v.vfValOff} style={sx(`font:inherit;opacity:${v.vfValOp};cursor:${v.vfValCur};width:100%;min-height:46px;display:flex;align-items:center;justify-content:center;padding:8px 18px;border-radius:999px;border:0;background:var(--color-accent-400);color:var(--color-surface);box-shadow:0 4px 14px rgba(93,82,148,.2);transition:background .2s ease, box-shadow .2s ease`)} sHover={sx("background:var(--color-accent-300);box-shadow:0 6px 18px rgba(93,82,148,.26)")} sActive={sx("background:var(--color-accent-200)")}>
                <span style={sx("font-family:'IM Fell English',serif;font-size:20px;line-height:1")}>
                  {v.L.vfValGo}
                </span>
              </H>
              {" "}
              <button type="button" className="btn btn-ghost" onClick={v.closeDialog} style={sx("align-self:center;font-size:14px;margin-top:-8px")}>
                {v.L.vfBackText}
              </button>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.dlgCommit ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label="Commit chapter" onClick={v.stop} style={v.noteInCommit && v.notes.inCommit ? sx("max-height:calc(100dvh - 24px);overflow-y:auto;box-sizing:border-box") : undefined}>
              <div className="dialog-title">
                {v.commitTitle}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.commitBody}
              </p>
              {v.commitOpens ? (
                <>
                  <p className="dialog-body" style={sx("margin:0;color:var(--color-accent-300)")}>
                    {v.commitChapterNote}
                  </p>
                </>
              ) : null}
              {v.story.myProposal ? (
                <>
                  <p className="dialog-body" style={sx("margin:0;color:var(--color-accent-300)")}>
                    {v.story.proposalNote}
                  </p>
                </>
              ) : null}
              {v.noteInCommit ? <CommitNote n={v.notes} /> : null}
              <div className="dialog-actions">
                <button type="button" className="btn btn-secondary" onClick={v.closeDialog}>
                  {v.L.notYet}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.commit}>
                  {v.L.commit}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.isStory && v.bookOpen ? <Notebook key={v.book.id} n={v.book} /> : null}
      {v.isStory && v.notesOpen ? <NotesOverlay key={v.notes.name + v.notesOpen} n={v.notes} /> : null}
      <div ref={v.rtTipRef} role="tooltip" style={sx("position:fixed;left:0;top:0;z-index:60;pointer-events:none;opacity:0;transition:opacity .4s;padding:4px 9px;border-radius:6px;background:var(--color-neutral-800);border:1px solid var(--color-neutral-700);box-shadow:var(--shadow-sm);font-size:12px;line-height:1.3;color:var(--color-neutral-200);white-space:nowrap")}>
        {v.L.retouchTip}
      </div>
      {v.dlgChapter ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label="Edit chapter" onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.chapterEditNum}
              </div>
              <div className="field" style={sx("margin:0")}>
                {" "}
                <label>
                  {v.L.title}
                </label>
                {" "}
                <H tag="input" className="input" sFocus={sx("outline:none;box-shadow:none;border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} type="text" value={v.chapterEditText} onChange={v.onChapterEdit} placeholder={v.L.nameThisChapterEdit} />
                {" "}
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.saveChapterEdit}>
                  {v.L.save}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgConfirmEnd ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.confirmEndHeading} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.confirmEndHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.confirmEndBody}
              </p>
              <div className="field" style={sx("margin:0")}>
                {" "}
                <label>
                  {v.confirmEndTitleLabel}
                </label>
                {" "}
                <H tag="input" className="input" sFocus={sx("outline:none;box-shadow:none;border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} type="text" value={v.endTitleText} onChange={v.onEndTitle} placeholder={v.L.nameThisStory} />
                {" "}
                <p style={sx("margin:8px 0 0;font-size:13px;color:var(--color-neutral-400)")}>
                  {v.confirmEndTitleHint}
                </p>
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.notYet}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmEnd} disabled={v.endTitleEmpty}>
                  {v.confirmEndCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgAfterEnd ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.afterEndHeading} onClick={v.stop} style={sx("gap:14px;max-height:calc(100dvh - 24px);overflow-y:auto")}>
              <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent-300)")}>
                <span style={sx("width:28px;height:0;border-top:1px solid currentColor;flex:none")} />
                {v.L.afterEndKicker}
              </div>
              <div className="dialog-title">
                {v.L.afterEndHead}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.L.afterEndPre}
                <em>
                  {v.afterEndName}
                </em>
                {v.L.afterEndPost}
              </p>
              <div style={sx("display:flex;flex-direction:column;gap:12px;margin-top:4px;padding:14px;border-radius:var(--radius-md);background:var(--color-accent-900);border:1px solid var(--color-accent-700)")}>
                <div style={sx("display:flex;align-items:center;gap:12px")}>
                  {" "}
                  <span style={sx("flex:none;width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:var(--color-accent-800);color:var(--color-accent-200)")}>
                    <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                      <path d="M216,112v96a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V112A16,16,0,0,1,56,96H80a8,8,0,0,1,0,16H56v96H200V112H176a8,8,0,0,1,0-16h24A16,16,0,0,1,216,112ZM93.66,69.66,120,43.31V136a8,8,0,0,0,16,0V43.31l26.34,26.35a8,8,0,0,0,11.32-11.32l-40-40a8,8,0,0,0-11.32,0l-40,40A8,8,0,0,0,93.66,69.66Z" />
                    </svg>
                  </span>
                  {" "}
                  <div style={sx("display:flex;flex-direction:column;gap:2px;min-width:0")}>
                    {" "}
                    <span style={sx("font-size:15px;font-weight:500;color:var(--color-neutral-100)")}>
                      {v.L.shareCta}
                    </span>
                    {" "}
                    <span data-tms-linkline="" style={sx("font-size:13px;color:var(--color-accent-200);text-wrap:pretty")}>
                      {v.L.shareSub}
                    </span>
                    {" "}
                  </div>
                </div>
                <SendLink d={v.shareVals} L={v.L} />
              </div>
              {" "}
              <button type="button" className="btn btn-secondary" onClick={v.readFinished} style={sx("align-self:flex-end;margin-top:6px")}>
                {v.L.readStory}
              </button>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.dlgLibShare && v.libShareVals ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.shareCta} onClick={v.stop} style={sx("gap:14px;max-height:calc(100dvh - 24px);overflow-y:auto")}>
              <div style={sx("display:flex;align-items:center;gap:10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-accent-300)")}>
                <span style={sx("width:28px;height:0;border-top:1px solid currentColor;flex:none")} />
                {v.L.shareCta}
                <button type="button" className="btn btn-ghost btn-icon" onClick={v.closeDialog} aria-label={v.L.close} title={v.L.close} style={sx("margin:-6px -8px -6px auto;color:var(--color-neutral-500)")}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9" /><path d="M12.5 3.5l-9 9" /></svg>
                </button>
              </div>
              <div className="dialog-title">
                {v.libShareTitle}
              </div>
              <p data-tms-linkline="" className="dialog-body" style={sx("margin:0")}>
                {v.libShareSubT}
              </p>
              <SendLink d={v.libShareVals} L={v.L} />
              <H tag="button" type="button" onClick={v.previewLibShare} style={sx("align-self:flex-end;padding:4px 0;border:0;background:none;font:inherit;font-size:13px;color:var(--color-accent-300);cursor:pointer")} sHover={sx("color:var(--color-accent)")}>
                {v.L.readPreviewCta}{" "}→
              </H>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgReinvite ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.reinvTitle} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.reinvTitle}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.reinvBody}
              </p>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmReinvite}>
                  {v.reinvCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgAccept ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.acceptHeading} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.acceptHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.acceptBody}
              </p>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmAccept}>
                  {v.acceptCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgCancelInv ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.cancelHeading} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.cancelHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.cancelBody}
              </p>
              <div className="dialog-actions" style={sx("flex-wrap:wrap")}>
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog} style={sx("white-space:nowrap")}>
                  {v.L.keepInvite}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmCancelInvite} style={sx("white-space:nowrap")}>
                  {v.cancelCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgDelAcct ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDelAcct} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.acct.delHead} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.acct.delHead}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.L.acct.delBody}
              </p>
              <label style={sx("display:flex;align-items:center;gap:10px;font-size:16px;cursor:pointer;padding:4px 0")}>
                <input type="checkbox" checked={v.delAcctOk} onChange={v.onDelAcctOk} disabled={v.delAcctBusy} style={sx("width:18px;height:18px;margin:0;flex:none;accent-color:var(--color-accent-400);cursor:pointer")} />
                <span>
                  {v.L.acct.delCheck}
                </span>
              </label>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDelAcct} disabled={v.delAcctBusy}>
                  {v.L.acct.delCancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmDelAcct} disabled={v.delAcctOff} style={sx("background:#9a3b2f;border-color:#9a3b2f;color:#fffdf8;opacity:" + v.delAcctOp)}>
                  {v.delAcctCtaLabel}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgDelStory ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.delHeading} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.delHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.delBody}
              </p>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmDelStory}>
                  {v.L.delCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgDecline ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.declineHeading} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.declineHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.declineBody}
              </p>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.confirmDecline}>
                  {v.L.declineCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgEndTitle ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.agreeEndRename} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.endTitleHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.L.endTitleBody}
              </p>
              <div className="field" style={sx("margin:0")}>
                {" "}
                <label>
                  {v.L.title}
                </label>
                {" "}
                <H tag="input" className="input" sFocus={sx("outline:none;box-shadow:none;border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} type="text" value={v.endTitleText} onChange={v.onEndTitle} placeholder={v.L.nameThisStory} />
                {" "}
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.agreeEndWithTitle} disabled={v.endTitleEmpty}>
                  {v.L.confirmEndCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgCounterTitle ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.counterTitleCta} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.counterTitleHeading}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.counterTitleBody}
              </p>
              <div className="field" style={sx("margin:0")}>
                {" "}
                <label>
                  {v.L.title}
                </label>
                {" "}
                <H tag="input" className="input" sFocus={sx("outline:none;box-shadow:none;border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} type="text" value={v.endTitleText} onChange={v.onEndTitle} placeholder={v.L.nameThisStory} />
                {" "}
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.sendCounterTitle} disabled={v.counterTitleInvalid}>
                  {v.L.counterTitleSend}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgTitle ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.editStoryTitle} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.titleDialogTitle}
              </div>
              {v.titleEditHasSeries ? (
                <>
                  <div className="field" style={sx("margin:0")}>
                    {" "}
                    <label>
                      {v.L.seriesLabel}
                    </label>
                    {" "}
                    <H tag="input" className="input" sFocus={sx("outline:none;box-shadow:none;border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} type="text" value={v.titleEditSeries} onChange={v.onSeriesEdit} placeholder={v.L.nameThisSeries} />
                    {" "}
                  </div>
                </>
              ) : null}
              <div className="field" style={sx("margin:0")}>
                {" "}
                <label>
                  {v.titleFieldLabel}
                </label>
                {" "}
                <H tag="input" className="input" sFocus={sx("outline:none;box-shadow:none;border-color:color-mix(in srgb, var(--color-text) 45%, transparent)")} type="text" value={v.titleEditText} onChange={v.onTitleEdit} placeholder={v.L.nameThisStory} />
                {" "}
              </div>
              <div className="dialog-actions">
                <button type="button" className="btn btn-ghost" onClick={v.closeDialog}>
                  {v.L.cancel}
                </button>
                <button type="button" className="btn btn-primary" onClick={v.saveTitleEdit} disabled={v.titleEditEmpty}>
                  {v.L.save}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.colorsOpen ? (
        <>
          <div onClick={v.closeColors} style={sx("position:fixed;inset:0;z-index:34")} />
          <div data-tms-colors="" role="dialog" aria-label={v.L.colorHead}>
            <div data-tms-colors-head="">
              <span data-short="">{v.L.colorBtn}</span>
              <span data-long="">{v.L.colorHead}</span>
              <button type="button" onClick={v.closeColors} aria-label={v.L.close} title={v.L.close} style={sx("display:flex;padding:8px;margin:-8px;border:0;background:none;color:var(--color-neutral-500);cursor:pointer")}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9" /><path d="M12.5 3.5l-9 9" /></svg></button>
            </div>
            <div data-tms-colors-grid="">
              {(v.swatches || []).map((sw, __i0) => (
                    <Fragment key={__i0}>
                      {" "}
                      <H tag="button" type="button" onClick={sw.pick} disabled={sw.taken} title={sw.title} aria-label={sw.title} style={sx(`position:relative;display:flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border:0;border-radius:50%;box-sizing:border-box;cursor:${sw.cursor};background:${sw.bg};box-shadow:${sw.ring};color:var(--color-bg);font:inherit;font-size:13px;font-weight:600;transition:transform .12s ease, box-shadow .2s ease`)} sHover={sx(`transform:${sw.hoverTf}`)}>
                        {" "}
                        {sw.taken ? (
                          <>
                            <span style={sx("position:absolute;right:-4px;bottom:-4px;display:flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;box-sizing:border-box;background:var(--color-neutral-700);border:2px solid var(--color-surface);color:var(--color-text);font-size:9px;font-weight:600;line-height:1")}>
                              {sw.initial}
                            </span>
                          </>
                        ) : null}
                        {" "}
                      </H>
                      {" "}
                    </Fragment>
                  ))}
            </div>
          </div>
        </>
      ) : null}
      {v.dlgSettings ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.editSettings} onClick={v.stop} style={sx("gap:20px;max-height:calc(100vh - 40px);overflow:auto")}>
              <div style={sx("display:flex;align-items:center;justify-content:space-between")}>
                <div className="dialog-title">{v.L.editSettings}</div>
                <button type="button" className="btn btn-ghost btn-icon" onClick={v.closeDialog} aria-label={v.L.close} title={v.L.close} style={sx("margin:-6px -8px -6px auto;color:var(--color-neutral-500)")}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9" /><path d="M12.5 3.5l-9 9" /></svg></button>
              </div>
              <div style={sx("display:flex;flex-direction:column;gap:10px")}>
                <div style={sx("font-size:14px;font-weight:500")}>{v.L.turnsHead}</div>
                {v.perPick ? (
                  <div role="group" aria-label={v.L.turnsHead} style={sx("display:flex;flex-wrap:wrap;gap:6px")}>
                    {(v.perOpts || []).map((p, __i0) => (
                      <H key={__i0} tag="button" type="button" onClick={p.pick} aria-pressed={p.sel} style={sx(`font:inherit;font-size:13px;padding:5px 9px;white-space:nowrap;flex:none;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>{p.label}</H>
                    ))}
                  </div>
                ) : null}
                {v.perCanPropose ? (
                  <button type="button" className="btn btn-primary" onClick={v.perPropose} style={sx("align-self:flex-start;margin-top:4px")}>{v.perProposeLabel}</button>
                ) : null}
                {v.perMine ? (
                  <div style={sx("display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:var(--radius-md);background:var(--color-accent-900)")}>
                    <span style={sx("flex:1;display:flex;flex-direction:column;font-size:14px;line-height:1.45")}>
                      <span>{v.perSentTitle}</span>
                      <span style={sx("font-size:13px;color:var(--color-neutral-400)")}>{v.perWaitLine}</span>
                    </span>
                    <button type="button" className="btn btn-ghost" onClick={v.perWithdraw}>{v.L.perWithdraw}</button>
                  </div>
                ) : null}
                {v.perAsk ? (
                  <div style={sx("display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:var(--radius-md);background:var(--color-accent-900);font-size:14px")}>
                    {v.perAskTitle}
                    <span style={sx("display:flex;flex-wrap:wrap;gap:8px")}>
                      <button type="button" className="btn btn-primary" onClick={v.perAccept}>{v.L.perAccept}</button>
                      <button type="button" className="btn btn-secondary" onClick={v.perKeep}>{v.perKeepLabel}</button>
                    </span>
                  </div>
                ) : null}
              </div>
              {v.bookSet ? <div style={sx("border-top:1px solid var(--color-divider);padding-top:18px")}><NotebookSetting n={v.book} /></div> : null}
              {v.story.canPause ? (
                <div style={sx("border-top:1px solid var(--color-divider);padding-top:18px;display:flex;flex-direction:column;gap:10px")}>
                  <div style={sx("display:flex;flex-direction:column;gap:3px")}>
                    <div style={sx("font-size:14px;font-weight:500")}>{v.L.pauseHead}</div>
                    <div style={sx("font-size:13px;line-height:1.45;color:var(--color-neutral-400)")}>{v.pauseHint}</div>
                  </div>
                  <div role="group" aria-label={v.L.pauseHead} style={sx("display:flex;flex-wrap:wrap;gap:6px")}>
                    {(v.pauseOpts || []).map((p, __i0) => (
                      <H key={__i0} tag="button" type="button" onClick={p.pick} aria-pressed={p.sel} style={sx(`font:inherit;font-size:13px;padding:5px 9px;white-space:nowrap;flex:none;border-radius:999px;border:1.5px solid ${p.bd};background:${p.bg};color:var(--color-text);cursor:pointer;transition:border-color .12s ease, background .12s ease`)} sHover={sx("border-color:var(--color-accent-500)")}>{p.label}</H>
                    ))}
                  </div>
                  {v.pausePicked ? <button type="button" className="btn btn-primary" onClick={v.pauseNow} style={sx("align-self:flex-start;margin-top:4px")}>{v.pauseCtaLabel}</button> : null}
                </div>
              ) : null}
              {v.story.isPaused && v.story.myTurn ? (
                <div style={sx("border-top:1px solid var(--color-divider);padding-top:18px;display:flex;flex-direction:column;gap:10px")}>
                  <div style={sx("font-size:14px;font-weight:500")}>{v.story.pausedUntil}</div>
                  <button type="button" className="btn btn-secondary" onClick={v.resumeNow} style={sx("align-self:flex-start")}>{v.L.pauseResume}</button>
                </div>
              ) : null}
              {v.story.canCancel || v.story.canLeaveStory ? (
                <div style={sx("border-top:1px solid var(--color-divider);padding-top:18px;display:flex;flex-direction:column;gap:10px")}>
                  {v.story.canCancel ? <button type="button" className="btn btn-secondary" style={sx("align-self:flex-start;color:#9a3b2f;border-color:#9a3b2f")} onClick={v.askCancelInvite}>{v.story.cancelLabel}</button> : null}
                  {v.story.canLeaveStory ? <button type="button" className="btn btn-secondary" style={sx("align-self:flex-start;color:#9a3b2f;border-color:#9a3b2f")} onClick={v.askLeave}>{v.L.leaveLink}</button> : null}
                </div>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
      {v.suggestPanel ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeSuggest} style={sx("z-index:40;position:fixed;inset:0;height:100dvh;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px")}>
            <div className="dialog" role="dialog" aria-label={v.L.suggestBrowse} onClick={v.stop} style={sx("gap:16px;width:100%;max-width:520px;max-height:calc(100dvh - 32px);overflow-y:auto;margin:auto;box-sizing:border-box")}>
              <div style={sx("display:flex;align-items:center;gap:10px")}>
                <svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="var(--color-accent-300)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M88 232h80" />
                  <path d="M78.7 167A79.5 79.5 0 0 1 48 104.5C47.8 61.1 82.7 25 126.1 24a80 80 0 0 1 51.3 143A24.3 24.3 0 0 0 168 186v6a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8v-6a24.1 24.1 0 0 0-9.3-19z" />
                </svg>
                <span style={sx("font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--color-accent-300)")}>
                  {v.L.suggestKicker}
                </span>
                <button type="button" className="btn btn-ghost btn-icon" onClick={v.closeSuggest} aria-label={v.L.suggestClose} title={v.L.suggestClose} style={sx("margin:-6px -8px -6px auto;color:var(--color-neutral-500)")}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M4.5 4.5l7 7" />
                    <path d="M11.5 4.5l-7 7" />
                  </svg>
                </button>
              </div>
              <div style={sx("display:flex;align-items:center;gap:6px")}>
                {" "}
                <button type="button" className="btn btn-ghost btn-icon" onClick={v.prevSuggest} aria-label={v.L.suggestPrev} title={v.L.suggestPrev} style={sx("flex:none;color:var(--color-neutral-400)")}>
                  <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M160 208L80 128l80-80" />
                  </svg>
                </button>
                {" "}
                <p style={sx("flex:1;min-width:0;margin:0;min-height:7.5em;display:flex;align-items:center;font-family:'EB Garamond','Iowan Old Style',Georgia,serif;font-size:19px;line-height:1.5;color:var(--color-text);text-wrap:pretty;animation:tms-rise .25s ease both")} key={v.suggestText}>
                  {v.suggestText}
                </p>
                {" "}
                <button type="button" className="btn btn-ghost btn-icon" onClick={v.nextSuggest} aria-label={v.L.suggestNext} title={v.L.suggestNext} style={sx("flex:none;color:var(--color-neutral-400)")}>
                  <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M96 48l80 80-80 80" />
                  </svg>
                </button>
                {" "}
              </div>
              <div style={sx("display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px")}>
                {" "}
                <button type="button" className="btn btn-ghost" onClick={v.nextSuggest} style={sx("white-space:nowrap;display:inline-flex;align-items:center;gap:6px")}>
                  <svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M32 72h37.7a40 40 0 0 1 32.5 16.7l51.6 72.6a40 40 0 0 0 32.5 16.7H224" />
                    <path d="M200 48l24 24-24 24" />
                    <path d="M200 160l24 24-24 24" />
                    <path d="M146 89.6l8.2-11.6A40 40 0 0 1 186.3 64H224" />
                    <path d="M32 184h37.7a40 40 0 0 0 32.5-16.7l2.7-3.9" />
                  </svg>
                  {v.L.suggestNext}
                </button>
                {" "}
                <button type="button" className="btn btn-primary" onClick={v.useSuggest} style={sx("white-space:nowrap")}>
                  {v.L.suggestPick}
                </button>
                {" "}
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgLeave ? (
        <>
          <div className="dialog-backdrop" onClick={v.closeDialog} style={sx("z-index:40")}>
            <div className="dialog" role="dialog" aria-label={v.L.leaveHead} onClick={v.stop} style={sx("gap:14px")}>
              <div className="dialog-title">
                {v.L.leaveHead}
              </div>
              <p className="dialog-body" style={sx("margin:0")}>
                {v.leaveBody}
              </p>
              <fieldset style={sx("margin:0;padding:0;border:0;display:flex;flex-direction:column;gap:6px")}>
                <legend style={sx("padding:0;margin-bottom:6px;font-size:13px;color:var(--color-neutral-500)")}>
                  {v.leaveReasonQ}
                </legend>
                {" "}
                {(v.leaveReasons || []).map((r, __i0) => (
                  <Fragment key={__i0}>
                    {" "}
                    <label style={sx("display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer;min-height:32px")}>
                      <input type="radio" name="tms-leave" checked={r.checked} onChange={r.pick} style={sx("margin:0;accent-color:var(--color-accent)")} />
                      {r.label}
                    </label>
                    {" "}
                  </Fragment>
                ))}
                {" "}
              </fieldset>
              <div className="dialog-actions">
                <button type="button" className="btn btn-secondary" onClick={v.closeDialog} style={sx("white-space:nowrap;flex:none")}>
                  {v.L.leaveStay}
                </button>
                <button type="button" className="btn btn-ghost" onClick={v.confirmLeave} style={sx("color:#9a3b2f;white-space:nowrap;flex:none")}>
                  {v.L.leaveCta}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
      {v.dlgLeftDone ? (
        <>
          <div role="dialog" aria-modal="true" aria-label={v.L.leftHead} style={sx("position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:var(--color-bg);animation:tms-type .5s ease both")}>
            <div style={sx("display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;max-width:440px;animation:tms-rise .7s .15s ease both")}>
              {" "}
              <svg width="34" height="34" viewBox="0 0 256 256" fill="none" stroke="var(--color-accent)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M60 196c0-80 60-148 148-160-4 92-72 156-148 160z" />
                <path d="M60 196l-24 24" />
                <path d="M60 196l92-92" />
              </svg>
              {" "}
              <p style={sx("margin:0;font-family:'IM Fell English',Georgia,serif;font-size:clamp(28px,6vw,36px);line-height:1.2;color:var(--color-text);text-wrap:balance")}>
                {v.L.leftHead}
              </p>
              <p style={sx("margin:0;font-size:15px;line-height:1.55;color:var(--color-neutral-400);text-wrap:pretty")}>
                {v.leftBody}
              </p>
              {" "}
              <button type="button" className="btn btn-secondary" onClick={v.leftDoneGo} autoFocus={true} style={sx("margin-top:10px;white-space:nowrap")}>
                {v.L.leftCta}
              </button>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.arrivalOn ? (
        <>
          <div style={sx("position:fixed;inset:0;z-index:25;display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:none")}>
            <div role="dialog" aria-label={v.arrivalHead} style={sx(`pointer-events:auto;width:fit-content;max-width:min(340px,100%);box-sizing:border-box;padding:18px 22px 16px;border:1px solid color-mix(in srgb, var(--color-accent) 55%, transparent);border-radius:var(--radius-lg, 14px);background:#fffdf8;box-shadow:0 14px 36px rgba(43,36,28,.14), 0 2px 6px rgba(43,36,28,.06);display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;text-wrap:pretty;transition:opacity .5s ease, transform .5s ease;opacity:${v.arrivalOp};transform:${v.arrivalTf};animation:tms-rise .4s ease-out`)}>
              {" "}
              <svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="var(--color-accent)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={sx("margin-bottom:2px")}>
                <path d="M60 196c0-80 60-148 148-160-4 92-72 156-148 160z" />
                <path d="M60 196l-24 24" />
                <path d="M60 196l92-92" />
              </svg>
              {" "}
              <span style={sx("font-family:'IM Fell English',Georgia,serif;font-size:22px;line-height:1.2;color:#2b241c")}>
                {v.arrivalHead}
              </span>
              {" "}
              <span style={sx("font-size:14px;line-height:1.5;color:#5c5750;white-space:pre-line")}>
                {v.arrivalNoteText}
              </span>
              {" "}
              <button type="button" className="btn btn-primary" onClick={v.arrivalClose} autoFocus={true} style={sx("margin-top:8px")}>
                {v.L.arrivalOk}
              </button>
              {" "}
            </div>
          </div>
        </>
      ) : null}
      {v.hasToast ? (
        <>
          <div style={sx("position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:none")}>
            <div className="card elev-md" role="status" style={sx("padding:14px 20px;font-size:16px;text-align:center;max-width:min(360px,100%);background:#fffdf8;color:#2b241c;border:1px solid color-mix(in srgb, var(--color-accent) 55%, transparent);box-shadow:0 14px 36px rgba(43,36,28,.14), 0 2px 6px rgba(43,36,28,.06);animation:tms-rise .3s ease-out")}>
              {v.toast}
            </div>
          </div>
        </>
      ) : null}
      {v.secretOpen ? (
        <>
          <div role="dialog" aria-modal="true" onClick={v.closeSecret} style={sx("position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:32px;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,color-mix(in srgb,var(--color-accent) 22%,var(--color-bg)) 0%,var(--color-bg) 72%);cursor:pointer;animation:tms-type .6s ease both")}>
            <div aria-hidden="true" style={sx("position:absolute;left:50%;top:50%;width:min(720px,110vw);height:min(420px,70vh);border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--color-accent) 30%,transparent),transparent);filter:blur(20px);opacity:0;transform:translate(-50%,-50%);animation:tms-type 1s 3.6s ease forwards,tms-breathe 4.5s 4.6s ease-in-out infinite")} />
            <figure style={sx("position:relative;z-index:1;margin:0;max-width:620px;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center")}>
              <p style={sx("margin:0;font-family:'EB Garamond','Iowan Old Style',Palatino,Georgia,serif;font-size:18px;letter-spacing:.04em;color:var(--color-neutral-300);white-space:pre-wrap")}>
                <span style={sx("animation:tms-rise .8s .4s ease both;display:inline-block")}>
                  Bravo !
                </span>
              </p>
              <blockquote style={sx("margin:0;font-family:'EB Garamond','Iowan Old Style',Palatino,Georgia,serif;font-size:clamp(26px,4.4vw,40px);line-height:1.3;font-style:italic;color:var(--color-text);text-wrap:balance;animation:tms-secret 1.6s 1.6s ease both")}>
                « Certaines portes ne s’ouvrent qu’une fois qu’on a osé frapper. »
              </blockquote>
              <div style={sx("display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:18px;animation:tms-rise .8s 3.4s ease both")}>
                <div style={sx("font-size:13px;color:var(--color-neutral-500)")}>
                  Touchez n’importe où pour revenir
                </div>
              </div>
            </figure>
          </div>
        </>
      ) : null}
    </div>
  );
}
