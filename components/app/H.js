// @ts-nocheck
// An element with extra styles while hovered (sHover), pressed (sActive) or focused (sFocus).
import { createElement, useCallback, useEffect, useRef, useState } from "react";

const resend = (style) => {
  if (!style) return style;
  const out = {};
  for (const k in style) out[k] = typeof style[k] === "string" ? style[k] + " " : style[k];
  return out;
};

const chain = (a, b) => (a ? (e) => { a(e); b(e); } : b);

export function H({ tag, sHover, sActive, sFocus, style, ref, ...props }) {
  const own = useRef(null);
  // Must stay the same function between renders, or React detaches and reattaches the element each time.
  const setRef = useCallback((el) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  }, [ref]);
  // React does not always move the focus on mount (e.g. right after a click); do it here.
  useEffect(() => { if (props.autoFocus) { const id = requestAnimationFrame(() => own.current && own.current.focus()); return () => cancelAnimationFrame(id); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [hover, setHover] = useState(false);
  const [active, setActive] = useState(false);
  const [focus, setFocus] = useState(false);
  const off = props.disabled;
  const on = { hover: hover && !off && sHover, focus: focus && sFocus, active: active && !off && sActive };
  // When an extra style goes away, React clears its properties (e.g. borderColor), which would
  // also wipe that part of a shorthand (border). Re-sending the shorthands puts them back.
  const key = (on.hover ? 1 : 0) + (on.focus ? 2 : 0) + (on.active ? 4 : 0);
  const flip = useRef({ key: 0, odd: false });
  if (flip.current.key !== key) flip.current = { key, odd: !flip.current.odd };
  const base = flip.current.odd ? resend(style) : style;
  const merged = { ...base, ...on.hover, ...on.focus, ...on.active };
  return createElement(tag, {
    ...props,
    ref: setRef,
    style: merged,
    onMouseEnter: chain(props.onMouseEnter, () => setHover(true)),
    onMouseLeave: chain(props.onMouseLeave, () => { setHover(false); setActive(false); }),
    onMouseDown: chain(props.onMouseDown, () => setActive(true)),
    onMouseUp: chain(props.onMouseUp, () => setActive(false)),
    onFocus: chain(props.onFocus, () => setFocus(true)),
    onBlur: chain(props.onBlur, () => setFocus(false)),
  });
}
