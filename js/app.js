


// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;width:100%;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null ?
    keyOrEdits : { [keyOrEdits]: val };
    setValues((prev) => ({ ...prev, ...edits }));
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({ title = 'Tweaks', children }) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef({ x: 16, y: 16 });
  const PAD = 16;

  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth,h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y))
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);

  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);

  React.useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);else
      if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
  };

  const onDragStart = (e) => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX,sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = (ev) => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy)
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  if (!open) return null;
  return (
    <>
      <style>{__TWEAKS_STYLE}</style>
      <div ref={dragRef} className="twk-panel" data-noncommentable=""
      style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}>
        <div className="twk-hd" onMouseDown={onDragStart}>
          <b>{title}</b>
          <button className="twk-x" aria-label="Close tweaks"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={dismiss}>✕</button>
        </div>
        <div className="twk-body">{children}</div>
      </div>
    </>);

}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({ label, children }) {
  return (
    <>
      <div className="twk-sect">{label}</div>
      {children}
    </>);

}

function TweakRow({ label, value, children, inline = false }) {
  return (
    <div className={inline ? 'twk-row twk-row-h' : 'twk-row'}>
      <div className="twk-lbl">
        <span>{label}</span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>);

}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({ label, value, min = 0, max = 100, step = 1, unit = '', onChange }) {
  return (
    <TweakRow label={label} value={`${value}${unit}`}>
      <input type="range" className="twk-slider" min={min} max={max} step={step}
      value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </TweakRow>);

}

function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <button type="button" className="twk-toggle" data-on={value ? '1' : '0'}
      role="switch" aria-checked={!!value}
      onClick={() => onChange(!value)}><i /></button>
    </div>);

}

function TweakRadio({ label, value, options, onChange }) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  const opts = options.map((o) => typeof o === 'object' ? o : { value: o, label: o });
  const idx = Math.max(0, opts.findIndex((o) => o.value === value));
  const n = opts.length;

  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  const segAt = (clientX) => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor((clientX - r.left - 2) / inner * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };

  const onPointerDown = (e) => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = (ev) => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <TweakRow label={label}>
      <div ref={trackRef} role="radiogroup" onPointerDown={onPointerDown}
      className={dragging ? 'twk-seg dragging' : 'twk-seg'}>
        <div className="twk-seg-thumb"
        style={{ left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
          width: `calc((100% - 4px) / ${n})` }} />
        {opts.map((o) =>
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value}>
            {o.label}
          </button>
        )}
      </div>
    </TweakRow>);

}

function TweakSelect({ label, value, options, onChange }) {
  return (
    <TweakRow label={label}>
      <select className="twk-field" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const v = typeof o === 'object' ? o.value : o;
          const l = typeof o === 'object' ? o.label : o;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    </TweakRow>);

}

function TweakText({ label, value, placeholder, onChange }) {
  return (
    <TweakRow label={label}>
      <input className="twk-field" type="text" value={value} placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)} />
    </TweakRow>);

}

function TweakNumber({ label, value, min, max, step = 1, unit = '', onChange }) {
  const clamp = (n) => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({ x: 0, val: 0 });
  const onScrubStart = (e) => {
    e.preventDefault();
    startRef.current = { x: e.clientX, val: value };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = (ev) => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div className="twk-num">
      <span className="twk-num-lbl" onPointerDown={onScrubStart}>{label}</span>
      <input type="number" value={value} min={min} max={max} step={step}
      onChange={(e) => onChange(clamp(Number(e.target.value)))} />
      {unit && <span className="twk-num-unit">{unit}</span>}
    </div>);

}

function TweakColor({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <input type="color" className="twk-swatch" value={value}
      onChange={(e) => onChange(e.target.value)} />
    </div>);

}

function TweakButton({ label, onClick, secondary = false }) {
  return (
    <button type="button" className={secondary ? 'twk-btn secondary' : 'twk-btn'}
    onClick={onClick}>{label}</button>);

}

// (all tweaks helpers available in this scope)


const { useState, useEffect, useRef } = React;

/* ── Icons ── */
const LeafIcon = ({ color = 'var(--sage-light)', size = 20 }) =>
<svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
        <path d="M12 2C7 2 3 7 3 12c0 3.5 2 6.5 5 8l4-8 4 8c3-1.5 5-4.5 5-8 0-5-4-10-9-10z" fill={color} opacity="0.85" />
        <line x1="12" y1="22" x2="12" y2="10" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      </svg>;

const ArrowRight = () =>
<svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>;

const ChevronDown = () =>
<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M6 9l6 6 6-6" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>;

const CheckIcon = ({ color }) =>
<svg width="17" height="17" viewBox="0 0 17 17" fill="none" style={{ flexShrink: 0 }}>
        <path d="M3 8.5l4 4L14 4.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>;

const CloseX = () =>
<svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>;

const HamburgerIcon = () =>
<svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>;


/* ══════════════════════════════════════
   BOOKING MODAL
══════════════════════════════════════ */
function BookingModal({ open, onClose }) {
  const [step, setStep] = useState(1);
  const [chosen, setChosen] = useState(null);
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', mensaje: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {setStep(1);setChosen(null);setForm({ nombre: '', email: '', telefono: '', mensaje: '' });setErrors({});}
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const fn = (e) => {if (e.key === 'Escape') onClose();};
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [open, onClose]);

  if (!open) return null;

  const services = [
  { id: 'consulta', title: 'Consulta inicial', desc: 'Evaluación nutricional completa + plan personalizado', duration: '60 min', price: '$45.000' },
  { id: 'seguimiento', title: 'Seguimiento mensual', desc: 'Control de evolución y ajuste de hábitos', duration: '45 min', price: '$30.000' },
  { id: 'taller', title: 'Taller grupal', desc: 'Educación alimentaria en formato pequeño grupo', duration: '90 min', price: '$18.000 p/p' }];


  const validate = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'Ingresa tu nombre';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email inválido';
    if (!form.telefono.trim()) e.telefono = 'Ingresa tu teléfono';
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) {setErrors(e);return;}
    setSubmitting(true);
    setTimeout(() => {setSubmitting(false);setStep(3);}, 1200);
  };

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()}
    style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(8,6,2,0.72)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: 'hsl(35,18%,10%)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1.5rem', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto', padding: '2.5rem', position: 'relative' }}>

            {/* Close */}
            <button onClick={onClose} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', color: 'rgba(255,255,255,0.35)', cursor: 'pointer' }}><CloseX /></button>

            {/* Steps */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
              {[1, 2, 3].map((s) =>
          <React.Fragment key={s}>
                  <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: step >= s ? 'hsl(18,50%,57%)' : 'rgba(255,255,255,0.08)', color: step >= s ? 'white' : 'rgba(255,255,255,0.3)', fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-body)', transition: 'background 0.3s' }}>{s}</div>
                  {s < 3 && <div style={{ flex: 1, height: '1px', background: step > s ? 'hsl(18,50%,57%)' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }}></div>}
                </React.Fragment>
          )}
            </div>

            {/* Step 1 */}
            {step === 1 &&
        <>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 400, color: 'white', marginBottom: '0.5rem' }}>¿Qué tipo de consulta necesitas?</h2>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem', marginBottom: '1.75rem', fontFamily: 'var(--font-body)' }}>Elige el servicio que mejor se adapte a ti</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  {services.map((svc) =>
            <button key={svc.id} onClick={() => {setChosen(svc);setStep(2);}}
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', padding: '1.25rem 1.5rem', textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.2s, border-color 0.2s' }}
            onMouseEnter={(e) => {e.currentTarget.style.background = 'rgba(255,255,255,0.08)';e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)';}}
            onMouseLeave={(e) => {e.currentTarget.style.background = 'rgba(255,255,255,0.04)';e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';}}>
                      <div>
                        <div style={{ color: 'white', fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '0.9375rem', marginBottom: '0.2rem' }}>{svc.title}</div>
                        <div style={{ color: 'rgba(255,255,255,0.38)', fontFamily: 'var(--font-body)', fontSize: '0.8125rem' }}>{svc.desc}</div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '1rem' }}>
                        <div style={{ color: 'hsl(18,50%,72%)', fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 400 }}>{svc.price}</div>
                        <div style={{ color: 'rgba(255,255,255,0.28)', fontFamily: 'var(--font-body)', fontSize: '0.75rem' }}>{svc.duration}</div>
                      </div>
                    </button>
            )}
                </div>
              </>
        }

            {/* Step 2 */}
            {step === 2 &&
        <>
                <button onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.38)', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.875rem', marginBottom: '1rem', padding: 0, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>← Volver</button>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 400, color: 'white', marginBottom: '0.25rem' }}>Tus datos</h2>
                <p style={{ color: 'hsl(18,50%,68%)', fontSize: '0.8125rem', marginBottom: '1.75rem', fontFamily: 'var(--font-body)' }}>{chosen?.title} · {chosen?.duration} · {chosen?.price}</p>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[{ k: 'nombre', l: 'Nombre completo', t: 'text', p: 'María González' }, { k: 'email', l: 'Correo', t: 'email', p: 'maria@correo.cl' }, { k: 'telefono', l: 'Teléfono', t: 'tel', p: '+56 9 1234 5678' }].map(({ k, l, t, p }) =>
            <div key={k}>
                      <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', marginBottom: '0.375rem' }}>{l}</label>
                      <input type={t} placeholder={p} value={form[k]} onChange={(e) => {setForm((f) => ({ ...f, [k]: e.target.value }));setErrors((er) => ({ ...er, [k]: '' }));}} style={{ borderColor: errors[k] ? 'hsl(18,60%,55%)' : undefined }} />
                      {errors[k] && <p style={{ color: 'hsl(18,60%,65%)', fontSize: '0.75rem', marginTop: '0.25rem', fontFamily: 'var(--font-body)' }}>{errors[k]}</p>}
                    </div>
            )}
                  <div>
                    <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', marginBottom: '0.375rem' }}>¿Algo que deba saber? (opcional)</label>
                    <textarea placeholder="Cuéntame brevemente tu situación..." value={form.mensaje} onChange={(e) => setForm((f) => ({ ...f, mensaje: e.target.value }))} rows={3} style={{ resize: 'none' }} />
                  </div>
                  <button type="submit" disabled={submitting} className="pill-btn"
            style={{ background: 'hsl(18,50%,57%)', color: 'white', padding: '0.875rem', fontSize: '0.9375rem', justifyContent: 'center', opacity: submitting ? 0.7 : 1, marginTop: '0.25rem' }}>
                    {submitting ? 'Enviando…' : 'Confirmar reserva →'}
                  </button>
                </form>
              </>
        }

            {/* Step 3 */}
            {step === 3 &&
        <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', background: 'rgba(74,103,65,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path d="M5 14l6.5 6.5L23 7" stroke="hsl(120,28%,62%)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 400, color: 'white', marginBottom: '0.75rem' }}>¡Reserva enviada!</h2>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-body)', fontSize: '0.9375rem', lineHeight: 1.65, maxWidth: '360px', margin: '0 auto 2rem' }}>Te contactaré dentro de 24 horas hábiles para confirmar la hora y enviarte los detalles.</p>
                <button onClick={onClose} className="pill-btn" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: 'white', padding: '0.75rem 2rem', fontSize: '0.9375rem' }}>Cerrar</button>
              </div>
        }
          </div>
        </div>);

}

/* ══════════════════════════════════════
   NAVBAR
══════════════════════════════════════ */
function NavBar({ navBlur, sageColor, onBook, activeSection }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = [
  { label: 'Inicio', id: 'hero' }, { label: 'Servicios', id: 'servicios' },
  { label: 'Sobre mí', id: 'sobre' }, { label: 'Proceso', id: 'proceso' },
  { label: 'Reseñas', id: 'resenas' }, { label: 'Contacto', id: 'contacto' }];

  const scrollTo = (id) => {const el = document.getElementById(id);if (el) el.scrollIntoView({ behavior: 'smooth' });setMobileOpen(false);};

  return (
    <nav style={{ backdropFilter: `blur(${navBlur}px)`, WebkitBackdropFilter: `blur(${navBlur}px)`, background: 'rgba(16,12,6,0.82)', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '1.25rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: "1" }}>
            {/* Logo */}
            <div onClick={() => scrollTo('hero')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <LeafIcon color={sageColor} size={20} />
              <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.65rem', fontWeight: 400, letterSpacing: '-0.02em', color: 'white', lineHeight: 1 }}>Constanzia</span>
            </div>

            {/* Desktop links */}
            <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              {navItems.map(({ label, id }) =>
          <button key={id} onClick={() => scrollTo(id)} className={`nav-link${activeSection === id ? ' active' : ''}`} style={{ color: "rgb(255, 255, 255)" }}>{label}</button>
          )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button onClick={onBook} className="pill-btn" style={{ padding: '0.625rem 1.5rem', fontSize: '0.875rem', color: 'white', background: 'hsl(18,50%,57%)', border: 'none' }}>
                Reserva tu hora
              </button>
              <button className="hamburger" onClick={() => setMobileOpen((o) => !o)}
          style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', display: 'none' }}>
                <HamburgerIcon />
              </button>
            </div>
          </div>

          {/* Mobile drawer */}
          {mobileOpen &&
      <div style={{ background: 'rgba(18,13,7,0.98)', borderTop: '1px solid rgba(255,255,255,0.07)', padding: '0.75rem 2rem 1.25rem' }}>
              {navItems.map(({ label, id }) =>
        <button key={id} onClick={() => scrollTo(id)}
        style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.65)', fontFamily: 'var(--font-body)', fontSize: '1rem', padding: '0.75rem 0', cursor: 'pointer' }}>
                  {label}
                </button>
        )}
            </div>
      }
        </nav>);

}

/* ══════════════════════════════════════
   HERO
══════════════════════════════════════ */
function HeroSection({ tweaks, onBook }) {
  const videoRef   = useRef(null);
  const taglineRef = useRef(null);
  const titleRef   = useRef(null);
  const subtitleRef = useRef(null);

  useEffect(() => {
    const vid = videoRef.current; if (!vid) return;
    vid.muted = true; vid.volume = 0;
    const saved = parseFloat(localStorage.getItem('hero_vid_time') || '0');
    if (saved > 0) vid.currentTime = saved;
    const save = () => localStorage.setItem('hero_vid_time', vid.currentTime);
    vid.addEventListener('timeupdate', save);
    return () => vid.removeEventListener('timeupdate', save);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(CustomEase);
    CustomEase.create('breathe', 'M0,0 C0.1,0 0.2,0.4 0.3,0.65 0.55,0.95 0.65,1.02 0.82,1.004 1,1 1,1 1,1');

    const tl = gsap.timeline();

    // Tagline — bloque completo
    tl.from(taglineRef.current, {
      opacity: 0, y: 14, duration: 0.9, ease: 'power3.out'
    });

    // Título — palabra por palabra
    const titleWords = titleRef.current.querySelectorAll('.hw');
    tl.from(titleWords, {
      opacity: 0, y: 26, scale: 0.92, duration: 0.85, stagger: 0.07, ease: 'breathe'
    }, '-=0.5');

    // Blur extra en las palabras itálicas
    const italicWords = titleRef.current.querySelectorAll('.hw-italic');
    tl.from(italicWords, {
      filter: 'blur(6px)', duration: 1, stagger: 0.07, ease: 'power2.out'
    }, '<');

    // Subtítulo — palabra por palabra
    const subtitleWords = subtitleRef.current.querySelectorAll('.hw');
    tl.from(subtitleWords, {
      opacity: 0, y: 14, duration: 0.55, stagger: 0.035, ease: 'power2.out'
    }, '-=0.5');

    return () => tl.kill();
  }, []);

  const W = (word, italic = false) =>
    <span className={italic ? 'hw hw-italic' : 'hw'}
      style={{ display: 'inline-block', marginRight: '0.22em',
        ...(italic ? { fontStyle: 'italic', color: tweaks.accentColor } : {}) }}>
      {word}
    </span>;

  const subtitleText = 'Soy Constanza Villagrán, nutricionista especializada en nutricion clinica, en este camino te acompaño a construir hábitos sostenibles, sin dietas restrictivas ni culpa solo educación, escucha, y un plan que sí encaja en tu vida.';

  return (
    <section id="hero" style={{ position: 'relative', width: '100%', minHeight: '100vh', overflow: 'hidden', background: '#100d07' }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, backgroundImage: `url("assets/hero-fallback.png")`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.6)' }}></div>
          <video ref={videoRef} autoPlay loop muted playsInline
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 1 }}
      onLoadedData={(e) => {e.target.muted = true;e.target.volume = 0;}}>
            <source src="assets/video.mp4" type="video/mp4" />
          </video>
          <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${tweaks.overlayOpacity})`, zIndex: 2 }}></div>

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '8rem 1.5rem 6rem' }}>

              <p ref={taglineRef} style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.25em', color: tweaks.sageColor, fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.75rem' }}>
                {tweaks.tagline}
              </p>

              <h1 ref={titleRef} style={{ fontFamily: 'var(--font-display)', fontSize: `${tweaks.headingSize}px`, fontWeight: 400, lineHeight: 1.05, letterSpacing: '-0.03em', color: 'white', maxWidth: '1000px' }}>
                {W('Tu')}
                {W('relación', true)}{W('con', true)}{W('la', true)}{W('comida,', true)}
                {W('reescrita')}{W('con')}{W('calma.')}
              </h1>

              <p ref={subtitleRef} style={{ color: 'var(--muted-foreground)', fontSize: '1.0625rem', lineHeight: 1.7, maxWidth: '580px', marginTop: '2rem', fontFamily: 'var(--font-body)' }}>
                {subtitleText.split(' ').map((word, i) =>
                  <span key={i} className="hw" style={{ display: 'inline-block', marginRight: '0.25em' }}>{word}</span>
                )}
              </p>

              <button onClick={onBook} className="liquid-glass pill-btn anim-3"
          style={{ padding: '1.125rem 3.5rem', fontSize: '1rem', color: 'white', marginTop: '3rem', background: 'rgba(255,255,255,0.07)', border: 'none' }}>
                {tweaks.ctaText} <ArrowRight />
              </button>
            </main>
            {tweaks.showScrollHint &&
        <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '2rem' }}>
                <div className="scroll-hint" style={{ opacity: 0.5 }}><ChevronDown /></div>
              </div>
        }
          </div>
        </section>);

}

/* ══════════════════════════════════════
   SERVICIOS
══════════════════════════════════════ */
const FALLING_SHAPES = [
  {
    color: 'hsl(120,50%,42%)',
    render: (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"><path d="M12 3C8 3 4 8 4 13c0 3 1.5 5.5 4 7l4-8 4 8c2.5-1.5 4-4 4-7 0-5-4-10-8-10z" fill="${c}"/><line x1="12" y1="20" x2="12" y2="11" stroke="${c}" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/></svg>`
  },
  {
    color: 'hsl(18,80%,48%)',
    render: (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="14" r="7" fill="${c}"/><path d="M12 7C12 7 14.5 4 17 3" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/></svg>`
  },
  {
    color: 'hsl(50,90%,52%)',
    render: (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="${c}"/><line x1="12" y1="3" x2="12" y2="21" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/><line x1="3" y1="12" x2="21" y2="12" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/><line x1="5.4" y1="5.4" x2="18.6" y2="18.6" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/><line x1="18.6" y1="5.4" x2="5.4" y2="18.6" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/></svg>`
  },
  {
    color: 'hsl(120,55%,28%)',
    render: (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"><line x1="12" y1="21" x2="12" y2="4" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="8.5" cy="10" rx="4" ry="2.2" fill="${c}" transform="rotate(-35 8.5 10)"/><ellipse cx="15.5" cy="15" rx="4" ry="2.2" fill="${c}" transform="rotate(35 15.5 15)"/><ellipse cx="9" cy="17" rx="3" ry="1.8" fill="${c}" transform="rotate(-20 9 17)"/></svg>`
  },
  {
    color: 'hsl(35,70%,45%)',
    render: (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="12" rx="5" ry="8.5" fill="${c}"/></svg>`
  },
];

function useFallingElements(sectionId) {
  const particlesRef = useRef(null);
  useEffect(() => {
    const container = particlesRef.current;
    if (!container) return;
    let intervalId = null;
    const spawn = () => {
      if (!container) return;
      if (container.querySelectorAll('.falling-el').length >= 12) return;
      const shape = FALLING_SHAPES[Math.floor(Math.random() * FALLING_SHAPES.length)];
      const size  = 40 + Math.floor(Math.random() * 33);
      const opacity  = (0.12 + Math.random() * 0.13).toFixed(2);
      const duration = (5 + Math.random() * 4).toFixed(1);
      const drift    = (Math.random() > 0.5 ? 1 : -1) * (15 + Math.floor(Math.random() * 26));
      const rotate   = 120 + Math.floor(Math.random() * 241);
      const leftPct  = Math.floor(Math.random() * 94);
      const el = document.createElement('div');
      el.className = 'falling-el';
      el.style.setProperty('--el-opacity', opacity);
      el.style.setProperty('--el-duration', `${duration}s`);
      el.style.setProperty('--el-drift', `${drift}px`);
      el.style.setProperty('--el-rotate', `${rotate}deg`);
      el.style.left = `${leftPct}%`;
      el.innerHTML = shape.render(size, shape.color);
      el.addEventListener('animationend', () => el.remove(), { once: true });
      container.appendChild(el);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          spawn();
          intervalId = setInterval(spawn, 800);
        } else {
          clearInterval(intervalId);
          intervalId = null;
        }
      });
    }, { threshold: 0.1 });
    const section = document.getElementById(sectionId);
    if (section) observer.observe(section);
    return () => { observer.disconnect(); clearInterval(intervalId); };
  }, []);
  return particlesRef;
}

function ServiciosSection({ onBook, sageColor, accentColor }) {
  const particlesRef = useFallingElements('servicios');
  const services = [
  { icon: '◎', title: 'Consulta inicial', desc: 'Evaluación nutricional completa, anamnesis alimentaria y plan personalizado, adaptado a tu ritmo de vida y objetivos.' },
  { icon: '◈', title: 'Seguimiento mensual', desc: 'Control de evolución, ajuste de hábitos y soporte continuo. Nos reunimos cada mes para revisar avances y refinar el camino.' },
  { icon: '◇', title: 'Nutrición intuitiva', desc: 'Programa enfocado en reconectar con las señales de hambre y saciedad. Sin reglas rígidas — aprendes a escuchar tu cuerpo.' },
  { icon: '◉', title: 'Taller grupal', desc: 'Sesión educativa en formato pequeño grupo. Ideal para empresas, familias o grupos que quieran aprender juntos.' }];

  return (
    <section id="servicios" className="section-light" style={{ position: 'relative', padding: '7rem 2rem', overflow: 'hidden' }}>
          <div ref={particlesRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ maxWidth: '72rem', margin: '0 auto', position: 'relative', zIndex: 1 }}>
            <div style={{ marginBottom: '4rem' }}>
              <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.22em', color: sageColor, fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1rem' }}>Servicios</p>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.25rem,4vw,3.25rem)', fontWeight: 400, lineHeight: 1, letterSpacing: '-0.025em', color: 'hsl(35,15%,15%)', maxWidth: '520px' }}>
                Un acompañamiento para <em style={{ fontStyle: 'italic', color: accentColor }}>cada etapa</em>
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1.5rem' }}>
              {services.map((svc, i) =>
          <div key={i} className="service-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '1.5rem', color: sageColor, lineHeight: 1 }}>{svc.icon}</span>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.375rem', fontWeight: 400, color: 'hsl(35,15%,15%)', marginBottom: '0.625rem', lineHeight: 1.1 }}>{svc.title}</h3>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'hsl(35,10%,45%)', lineHeight: 1.65 }}>{svc.desc}</p>
                  </div>
                </div>
          )}
            </div>
            <div style={{ marginTop: '3.5rem', textAlign: 'center' }}>
              <button onClick={onBook} className="pill-btn" style={{ background: 'hsl(35,15%,15%)', color: 'white', padding: '0.9rem 2.5rem', fontSize: '0.9375rem' }}>
                Reserva tu consulta <ArrowRight />
              </button>
            </div>
          </div>
        </section>);

}

/* ══════════════════════════════════════
   TRANSFORMACIÓN — SVG MORPH
══════════════════════════════════════ */
const PATH_GORDO   = 'M150 8 C193 8 218 32 218 68 C218 92 204 105 182 112 C234 118 272 140 278 170 C290 200 285 238 272 262 C262 280 248 292 242 308 C238 328 236 350 234 372 C232 390 228 408 220 416 C208 420 188 420 176 416 C168 412 163 402 162 390 C161 372 160 350 158 330 C157 316 155 305 150 298 C145 305 143 316 142 330 C140 350 139 372 138 390 C137 402 132 412 124 416 C112 420 92 420 80 416 C72 408 68 390 66 372 C64 350 62 328 58 308 C52 292 38 280 28 262 C15 238 10 200 22 170 C28 140 66 118 118 112 C96 105 82 92 82 68 C82 32 107 8 150 8 Z';
const PATH_MEDIO   = 'M150 12 C186 12 208 34 208 66 C208 86 196 100 176 106 C215 112 245 128 252 152 C264 175 262 210 255 232 C250 248 242 260 238 275 C235 295 233 318 231 342 C229 362 228 382 226 404 C222 414 208 418 198 415 C187 412 181 402 180 390 C179 372 178 350 176 328 C175 312 173 300 150 292 C127 300 125 312 124 328 C122 350 121 372 120 390 C119 402 113 412 102 415 C92 418 78 414 74 404 C72 382 71 362 69 342 C67 318 65 295 62 275 C58 260 50 248 45 232 C38 210 36 175 48 152 C55 128 85 112 124 106 C104 100 92 86 92 66 C92 34 114 12 150 12 Z';
const PATH_DELGADO = 'M150 16 C180 16 198 36 198 62 C198 80 188 93 172 99 C200 105 222 118 228 138 C240 158 240 188 235 210 C232 226 226 240 224 254 C222 274 220 298 218 324 C216 348 215 370 214 396 C212 410 202 417 193 415 C183 413 178 404 177 392 C176 372 175 350 174 326 C173 308 172 295 150 288 C128 295 127 308 126 326 C125 350 124 372 123 392 C122 404 117 413 107 415 C98 417 88 410 86 396 C85 370 84 348 82 324 C80 298 78 274 76 254 C74 240 68 226 65 210 C60 188 60 158 72 138 C78 118 100 105 128 99 C112 93 102 80 102 62 C102 36 120 16 150 16 Z';

const ROAD = 'M 60,420 C 180,420 230,180 370,230 C 510,280 560,90 700,140 C 840,190 920,380 1080,310 C 1148,280 1168,220 1200,190';

function TransformacionSection({ sageColor, accentColor }) {
  const bodyGroupRef  = useRef(null);
  const particlesRef  = useFallingElements('transformacion');

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, MotionPathPlugin);

    const tl = gsap.timeline();

    tl.to(bodyGroupRef.current, {
      motionPath: {
        path: '#roadPath',
        align: '#roadPath',
        alignOrigin: [0.5, 1],
        autoRotate: false,
        start: 0,
        end: 1,
      },
      duration: 2,
      ease: 'none',
    }, 0);

    tl.to('#morphFigure', { morphSVG: '#pathMedioRef',   duration: 1, ease: 'none' }, 0);
    tl.to('#morphFigure', { morphSVG: '#pathDelgadoRef', duration: 1, ease: 'none' }, 1);

    const st = ScrollTrigger.create({
      trigger: '#transformacion',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 3,
      animation: tl,
    });

    return () => st.kill();
  }, []);

  return (
    <section id="transformacion" style={{ height: '140vh', background: 'hsl(35,18%,96%)' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>

        {/* Falling elements */}
        <div ref={particlesRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }} />

        {/* Texto motivador */}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '0 2rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.75rem,3vw,2.75rem)', fontWeight: 400, lineHeight: 1.15, letterSpacing: '-0.025em', color: 'hsl(35,15%,15%)' }}>
            Cada paso,{' '}
            <em style={{ fontStyle: 'italic', color: accentColor }}>una versión más plena</em>
            {' '}de ti.
          </h2>
        </div>

        {/* SVG camino */}
        <div style={{ width: '100%', maxWidth: '72rem', margin: '0 auto', padding: '0 2rem', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
          <svg width="100%" height="100%" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid meet">
            <path id="roadPath" d={ROAD}
              fill="none"
              stroke="hsl(35,20%,75%)"
              strokeWidth="3.5"
              strokeDasharray="10 8"
              strokeLinecap="round" />
            <g ref={bodyGroupRef}>
              <g transform="scale(0.17) translate(-150,-420)">
                <path id="morphFigure"    d={PATH_GORDO}   fill="black" />
                <path id="pathMedioRef"   d={PATH_MEDIO}   fill="none" visibility="hidden" />
                <path id="pathDelgadoRef" d={PATH_DELGADO} fill="none" visibility="hidden" />
              </g>
            </g>
          </svg>
        </div>

      </div>
    </section>
  );
}

/* ══════════════════════════════════════
   SOBRE MÍ
══════════════════════════════════════ */
function SobreSection({ sageColor, accentColor }) {
  const valores = ['Sin dietas restrictivas', 'Educación, no reglas', 'Escucha activa', 'Plan adaptado a tu vida', 'Sin culpa alimentaria', 'Hábitos sostenibles'];
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [wordsVisible, setWordsVisible] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Stagger heading words after visible */
  useEffect(() => {
    if (!visible) return;
    const words = 10; // "Creo que comer bien no debería sentirse como un esfuerzo"
    for (let i = 0; i <= words; i++) {
      setTimeout(() => setWordsVisible(i), i * 90);
    }
  }, [visible]);

  /* Split heading into animatable word spans */
  const headingLines = [
    ['Creo', 'que', 'comer', 'bien'],
    ['no', 'debería', 'sentirse'],
  ];
  let wordIdx = 0;
  const WordSpan = ({ word, italic }) => {
    const idx = wordIdx++;
    const shown = wordsVisible > idx;
    return (
      <span style={{
        display: 'inline-block',
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : 'translateY(18px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
        color: italic ? accentColor : 'white',
        fontStyle: italic ? 'italic' : 'normal',
      }}>{word}</span>
    );
  };

  /* Animated counter for a stat */
  const useCounter = (target, active, duration = 1200) => {
    const [val, setVal] = useState(0);
    useEffect(() => {
      if (!active) return;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        setVal(Math.round(ease * target));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, [active]);
    return val;
  };

  const years = useCounter(2, visible);
  const patients = useCounter(200, visible, 1600);

  return (
    <section id="sobre" ref={sectionRef} className="section-dark-green" style={{ padding: '7rem 2rem', overflow: 'hidden' }}>
      <style>{`
        @keyframes sobre-fade-up {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes line-expand {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @keyframes val-pop {
          0%   { transform: scale(0.7); opacity:0; }
          70%  { transform: scale(1.08); opacity:1; }
          100% { transform: scale(1); opacity:1; }
        }
        .sobre-tag { animation: sobre-fade-up 0.6s ease both; }
        .sobre-para { transition: opacity 0.7s ease, transform 0.7s ease; }
        .sobre-valor {
          opacity: 0; transform: translateX(-10px);
          transition: opacity 0.4s ease, transform 0.4s ease;
        }
        .sobre-valor.show { opacity: 1; transform: translateX(0); }
        .sobre-stat-line {
          height: 1px; background: ${accentColor};
          transform-origin: left;
          animation: line-expand 0.8s ease 0.5s both;
        }
        .sobre-stat-num {
          animation: val-pop 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.4s both;
        }
      `}</style>

      <div style={{ maxWidth: '72rem', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '5rem', alignItems: 'center' }}>

        {/* Photo col */}
        <div style={{ position: 'relative', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateX(-30px)', transition: 'opacity 0.8s ease 0.1s, transform 0.8s ease 0.1s' }}>
          <div style={{ aspectRatio: '3/4', borderRadius: '2rem', background: 'hsl(120,10%,20%)', overflow: 'hidden', position: 'relative', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `url("assets/photo-constanza.png")`, backgroundSize: 'cover', backgroundPosition: 'center top' }}></div>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, hsl(120,12%,14%) 0%, transparent 60%)' }}></div>
            <div className="liquid-glass" style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem', right: '1.5rem', borderRadius: '1rem', padding: '1rem 1.25rem', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1rem', color: 'white', marginBottom: '0.2rem' }}>Constanza Villagrán</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.73rem', color: sageColor, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Nutricionista · Universidad Andrés Bello</p>
            </div>
          </div>

          {/* Floating stats */}
          <div style={{ position: 'absolute', top: '2rem', right: '-1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {visible && (
              <>
                <div style={{ background: 'rgba(16,12,6,0.85)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', padding: '0.875rem 1.25rem', textAlign: 'center', minWidth: '5rem' }}>
                  <div className="sobre-stat-num" style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 400, color: accentColor, lineHeight: 1 }}>{years}+</div>
                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>años</div>
                </div>

              </>
            )}
          </div>
        </div>

        {/* Text col */}
        <div>
          {/* Tag */}
          <p className="sobre-tag" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.22em', color: sageColor, fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.25rem', opacity: visible ? 1 : 0 }}>Sobre mí</p>

          {/* Animated heading */}
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,3.5vw,2.875rem)', fontWeight: 400, lineHeight: 1.15, letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
            {headingLines.map((line, li) => (
              <div key={li} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.22em', marginBottom: '0.05em' }}>
                {line.map(w => <WordSpan key={w + li} word={w} />)}
              </div>
            ))}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.22em', marginBottom: '0.05em' }}>
              <WordSpan word="como" italic /><WordSpan word="un" italic /><WordSpan word="esfuerzo" italic />
            </div>
          </h2>

          {/* Accent line */}
          {visible && <div className="sobre-stat-line" style={{ marginBottom: '1.75rem', width: '3rem' }}></div>}

          {/* Paragraphs */}
          <p className="sobre-para" style={{ fontFamily: 'var(--font-body)', fontSize: '0.9375rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.75, marginBottom: '1.25rem', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(12px)', transitionDelay: '0.5s' }}>
            Soy nutricionista titulada de la Universidad Andres Bello, con más de 2 años acompañando a personas a construir una relación más sana y amable con la comida.
          </p>
          <p className="sobre-para" style={{ fontFamily: 'var(--font-body)', fontSize: '0.9375rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.75, marginBottom: '2.5rem', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(12px)', transitionDelay: '0.65s' }}>
            Mi enfoque no es prescriptivo, no te daré una lista de alimentos prohibidos. Te enseñaré a entender tu cuerpo, tus patrones y tu contexto y desde ahí construiremos juntas.
          </p>

          {/* Valores con stagger */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
            {valores.map((v, i) => (
              <div key={v} className={`sobre-valor${visible ? ' show' : ''}`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', transitionDelay: visible ? `${0.7 + i * 0.08}s` : '0s' }}>
                <CheckIcon color={sageColor} />
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.55)' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════
   PROCESO
══════════════════════════════════════ */
function ProcesoSection({ onBook, sageColor, accentColor }) {
  const steps = [
  { num: '01', title: 'Primera consulta', desc: 'Conversamos sobre tu historia, tus hábitos, tu relación con la comida y tus objetivos. Sin juicio, sin prisa.' },
  { num: '02', title: 'Tu plan personalizado', desc: 'Diseño un plan que encaja en tu vida real — tus horarios, preferencias, presupuesto y contexto.' },
  { num: '03', title: 'Seguimiento continuo', desc: 'Nos reunimos periódicamente para revisar avances, ajustar estrategias y celebrar cada pequeño logro.' },
  { num: '04', title: 'Autonomía alimentaria', desc: 'El objetivo final: que tengas las herramientas para tomar decisiones informadas y conscientes por tu cuenta.' }];


  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        obs.disconnect();
      }
    }, { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Stagger the active step highlight after visible */
  useEffect(() => {
    if (!visible) return;
    steps.forEach((_, i) => {
      setTimeout(() => setActiveStep(i), 200 + i * 180);
    });
  }, [visible]);

  return (
    <section id="proceso" ref={sectionRef} className="section-light" style={{ padding: '7rem 2rem', overflow: 'hidden' }}>
          <style>{`
            @keyframes proc-pop {
              0%   { transform: scale(0.55); opacity: 0; }
              65%  { transform: scale(1.12); opacity: 1; }
              100% { transform: scale(1);    opacity: 1; }
            }
            @keyframes proc-rise {
              from { opacity: 0; transform: translateY(22px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            @keyframes line-draw {
              from { transform: scaleX(0); }
              to   { transform: scaleX(1); }
            }
            .proc-card { transition: transform 0.28s ease, box-shadow 0.28s ease; }
            .proc-card:hover { transform: translateY(-6px) !important; box-shadow: 0 16px 48px rgba(0,0,0,0.08) !important; }
            .proc-num-bubble { transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease; }
          `}</style>

          <div style={{ maxWidth: '72rem', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '4.5rem', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(20px)', transition: 'opacity 0.7s ease, transform 0.7s ease' }}>
              <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.22em', color: sageColor, fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1rem' }}>El proceso</p>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.25rem,4vw,3.25rem)', fontWeight: 400, lineHeight: 1, letterSpacing: '-0.025em', color: 'hsl(35,15%,15%)', maxWidth: '480px' }}>
                Cómo <em style={{ fontStyle: 'italic', color: accentColor }}>trabajamos</em> juntas
              </h2>
            </div>

            {/* Connecting line */}
            <div style={{ position: 'relative', marginBottom: '0' }}>
              <div style={{
            position: 'absolute', top: '2.25rem', left: 'calc(2.25rem + 0px)', right: 'calc(2.25rem + 0px)',
            height: '1px', background: 'hsl(35,20%,85%)', zIndex: 0,
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr'
          }}>
                {/* Animated fill */}
                <div ref={lineRef} style={{
              gridColumn: '1 / -1',
              height: '1px',
              background: `linear-gradient(90deg, ${accentColor}, ${sageColor})`,
              transformOrigin: 'left center',
              transform: visible ? 'scaleX(1)' : 'scaleX(0)',
              transition: visible ? 'transform 1.1s cubic-bezier(0.4,0,0.2,1) 0.3s' : 'none'
            }}></div>
              </div>

              {/* Steps grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '2rem', position: 'relative', zIndex: 1 }}>
                {steps.map((step, i) => {
              const isActive = activeStep >= i;
              const isHov = hovered === i;
              return (
                <div key={i} className="proc-card"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: 'flex', flexDirection: 'column', gap: '1.5rem',
                  padding: '0 0.5rem',
                  opacity: isActive ? 1 : 0,
                  animation: isActive ? `proc-rise 0.55s ease-out both` : 'none',
                  animationDelay: `${i * 0.18}s`
                }}>

                      {/* Number bubble */}
                      <div className="proc-num-bubble" style={{
                    width: '4.5rem', height: '4.5rem', borderRadius: '50%',
                    background: isHov ? accentColor : i === 0 ? 'hsl(35,15%,15%)' : 'white',
                    border: `1.5px solid ${isHov ? accentColor : i === 0 ? 'hsl(35,15%,15%)' : 'hsl(35,20%,86%)'}`,
                    boxShadow: isHov ? `0 8px 28px ${accentColor}44` : i === 0 ? '0 4px 16px rgba(0,0,0,0.15)' : 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    animation: isActive ? `proc-pop 0.55s cubic-bezier(0.34,1.56,0.64,1) both` : 'none',
                    animationDelay: `${i * 0.18}s`
                  }}>
                        <span style={{
                      fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 400,
                      color: isHov ? 'white' : i === 0 ? 'white' : 'hsl(35,20%,55%)',
                      transition: 'color 0.3s ease'
                    }}>{step.num}</span>
                      </div>

                      {/* Text */}
                      <div>
                        <h3 style={{
                      fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 400,
                      color: isHov ? 'hsl(18,40%,35%)' : 'hsl(35,15%,15%)',
                      marginBottom: '0.625rem', lineHeight: 1.1,
                      transition: 'color 0.25s ease'
                    }}>{step.title}</h3>
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'hsl(35,10%,45%)', lineHeight: 1.65 }}>{step.desc}</p>
                      </div>
                    </div>);

            })}
              </div>
            </div>

            {/* CTA */}
            <div style={{ marginTop: '4.5rem', textAlign: 'center', opacity: visible ? 1 : 0, transition: 'opacity 0.7s ease 0.9s' }}>
              <button onClick={onBook} className="pill-btn" style={{ background: 'hsl(18,50%,57%)', color: 'white', padding: '0.9rem 2.5rem', fontSize: '0.9375rem' }}>
                Empieza ahora <ArrowRight />
              </button>
            </div>
          </div>
        </section>);

}

/* ══════════════════════════════════════
   CONTACTO
══════════════════════════════════════ */
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzGpzb8CkqWK_Citvb3mrayjopHoDhDV0itQs2105IAK8lyNfo8pAeNgZvd14anVyB9/exec';

function ContactoSection({ onBook, sageColor, accentColor }) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', mensaje: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.email || !form.mensaje) return;
    setSending(true);
    try {
      await fetch(SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha: new Date().toLocaleString('es-CL'),
          nombre: form.nombre,
          email: form.email,
          telefono: form.telefono,
          mensaje: form.mensaje,
        }),
      });
    } catch (_) {}
    setSending(false);
    setSent(true);
  };

  return (
    <section id="contacto" className="section-dark-warm" style={{ padding: '7rem 2rem 5rem' }}>
          <div style={{ maxWidth: '72rem', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '5rem', alignItems: 'start' }}>
            {/* Left */}
            <div>
              <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.22em', color: sageColor, fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.25rem' }}>Contacto</p>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem,3.5vw,2.875rem)', fontWeight: 400, lineHeight: 1.05, letterSpacing: '-0.025em', color: 'white', marginBottom: '1.5rem' }}>
                ¿Lista para <em style={{ fontStyle: 'italic', color: accentColor }}>dar el primer paso</em>?
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9375rem', color: 'rgba(255,255,255,0.42)', lineHeight: 1.75, marginBottom: '2.5rem' }}>
                Escríbeme con cualquier duda o reserva directamente tu hora. Respondo en menos de 24 horas hábiles.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
                {[{ l: 'Instagram', v: '@constanzia.nutricional' }, { l: 'Email', v: 'hola@constanzia.cl' }, { l: 'Ubicación', v: 'Santiago · Online disponible' }].map(({ l, v }) =>
            <div key={l} style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.22)' }}>{l}</span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9375rem', color: 'rgba(255,255,255,0.65)' }}>{v}</span>
                  </div>
            )}
              </div>
              <button onClick={onBook} className="pill-btn" style={{ background: 'hsl(18,50%,57%)', color: 'white', padding: '0.875rem 2rem', fontSize: '0.9375rem' }}>
                Reservar hora ahora <ArrowRight />
              </button>
            </div>

            {/* Right: form */}
            <div>
              {sent ?
          <div style={{ background: 'rgba(100,140,80,0.08)', border: '1px solid rgba(100,140,80,0.2)', borderRadius: '1.25rem', padding: '2.5rem', textAlign: 'center' }}>
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ margin: '0 auto 1rem' }}>
                    <path d="M8 20l9 9L32 11" stroke={sageColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'white', marginBottom: '0.5rem' }}>¡Mensaje enviado!</p>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.38)' }}>Te responderé pronto.</p>
                </div> :

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[{ k: 'nombre', l: 'Nombre', t: 'text', p: 'Tu nombre' }, { k: 'email', l: 'Email', t: 'email', p: 'tu@correo.cl' }, { k: 'telefono', l: 'Teléfono', t: 'tel', p: '+56 9 XXXX XXXX' }].map(({ k, l, t, p }) =>
            <div key={k}>
                      <label style={{ display: 'block', color: 'rgba(255,255,255,0.42)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', marginBottom: '0.375rem', letterSpacing: '0.03em' }}>{l}</label>
                      <input type={t} placeholder={p} value={form[k]} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
                    </div>
            )}
                  <div>
                    <label style={{ display: 'block', color: 'rgba(255,255,255,0.42)', fontFamily: 'var(--font-body)', fontSize: '0.8rem', marginBottom: '0.375rem', letterSpacing: '0.03em' }}>Mensaje</label>
                    <textarea placeholder="¿En qué puedo ayudarte?" value={form.mensaje} onChange={(e) => setForm((f) => ({ ...f, mensaje: e.target.value }))} rows={4} style={{ resize: 'none' }} />
                  </div>
                  <button type="submit" className="pill-btn"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'white', padding: '0.875rem', fontSize: '0.9375rem', justifyContent: 'center', transition: 'background 0.2s, transform 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}>
                    {sending ? 'Enviando…' : 'Enviar mensaje →'}
                  </button>
                </form>
          }
            </div>
          </div>

          {/* Footer */}
          <div style={{ maxWidth: '72rem', margin: '5rem auto 0', paddingTop: '2.5rem', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <LeafIcon color={sageColor} size={16} />
              <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.25rem', color: 'rgba(255,255,255,0.35)' }}>Constanzia</span>
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.18)' }}>© 2026 Constanza Villagrán · Nutricionista</p>
          </div>
        </section>);

}

/* ══════════════════════════════════════
   HOOK: useScrollFade
   Adds a gentle opacity+scale fade as a
   section leaves the viewport upward.
══════════════════════════════════════ */
function useScrollFade(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const gone = -rect.top;
      const fadeStart = vh * 0.55;
      const fadeEnd = vh * 1.1;
      if (gone < fadeStart) {
        el.style.opacity = '1';
        el.style.transform = 'scale(1)';
      } else if (gone > fadeEnd) {
        el.style.opacity = '0.15';
        el.style.transform = 'scale(0.985)';
      } else {
        const t = (gone - fadeStart) / (fadeEnd - fadeStart);
        el.style.opacity = String(1 - t * 0.85);
        el.style.transform = `scale(${1 - t * 0.015})`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}

/* helper: wrap a section with scroll-fade */
function FadeSection({ children, style, ...props }) {
  const ref = useRef(null);
  useScrollFade(ref);
  return (
    <div ref={ref} style={{ transformOrigin: 'center top', willChange: 'opacity,transform', ...style }} {...props}>
          {children}
        </div>);

}

/* ══════════════════════════════════════
   RESEÑAS
══════════════════════════════════════ */
function ResenasSection({ onBook, sageColor, accentColor }) {
  const testimonios = [
  { nombre: 'Valentina M.', rol: 'Diseñadora, 28 años', texto: 'Llegué pensando que necesitaba otra dieta. Constanza me enseñó que lo que necesitaba era entender mi cuerpo. En 3 meses cambié mi relación con la comida para siempre.', stars: 5 },
  { nombre: 'Catalina R.', rol: 'Mamá y profesora, 34 años', texto: 'Por primera vez en mi vida no siento culpa después de comer. El plan encaja en mi vida real — con niños, trabajo y todo. No se lo esperaba, de verdad.', stars: 5 },
  { nombre: 'Isidora F.', rol: 'Estudiante de medicina, 23 años', texto: 'Sabía mucha teoría sobre nutrición pero no podía aplicarla a mí misma. Constanza me ayudó a conectar el conocimiento con la práctica cotidiana.', stars: 5 },
  { nombre: 'Sofía T.', rol: 'Emprendedora, 31 años', texto: 'Nada de restricciones ni alimentos prohibidos. Solo educación, escucha y un plan que tiene sentido. La mejor inversión que hice en mi bienestar.', stars: 5 },
  { nombre: 'María José C.', rol: 'Arquitecta, 26 años', texto: 'Venía muy escéptica — había probado todo antes. Pero el enfoque de Constanza es completamente diferente. Humano, sin juicio, y con resultados reales.', stars: 5 }];


  const [current, setCurrent] = useState(0);
  const [animDir, setAnimDir] = useState(null); // 'left' | 'right'
  const [isAnimating, setIsAnimating] = useState(false);
  const autoRef = useRef(null);
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  const go = (dir) => {
    if (isAnimating) return;
    setAnimDir(dir);
    setIsAnimating(true);
    setTimeout(() => {
      setCurrent((c) => {
        if (dir === 'right') return (c + 1) % testimonios.length;
        return (c - 1 + testimonios.length) % testimonios.length;
      });
      setAnimDir(null);
      setIsAnimating(false);
    }, 380);
  };

  /* autoplay */
  useEffect(() => {
    autoRef.current = setInterval(() => go('right'), 5000);
    return () => clearInterval(autoRef.current);
  }, [isAnimating]);

  /* intersection */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {if (e.isIntersecting) setVisible(true);}, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const t = testimonios[current];
  const prev = testimonios[(current - 1 + testimonios.length) % testimonios.length];
  const next = testimonios[(current + 1) % testimonios.length];

  const slideStyle = {
    transition: isAnimating ? 'opacity 0.38s ease, transform 0.38s ease' : 'none',
    opacity: isAnimating ? 0 : 1,
    transform: isAnimating ?
    animDir === 'right' ? 'translateX(-32px) scale(0.97)' : 'translateX(32px) scale(0.97)' :
    'translateX(0) scale(1)'
  };

  return (
    <section id="resenas" ref={sectionRef} style={{ background: 'hsl(35,25%,10%)', padding: '7rem 2rem', overflow: 'hidden' }}>
          <style>{`
            @keyframes res-fade-in {
              from { opacity:0; transform:translateY(28px); }
              to   { opacity:1; transform:translateY(0); }
            }
            .res-dot { transition: width 0.35s ease, background 0.35s ease; cursor:pointer; border:none; padding:0; border-radius:999px; }
            .res-dot:hover { background: rgba(255,255,255,0.6) !important; }
            .res-nav { background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); border-radius:50%; width:2.75rem; height:2.75rem; display:flex; align-items:center; justify-content:center; cursor:pointer; color:rgba(255,255,255,0.6); transition:background 0.2s, color 0.2s, transform 0.2s; flex-shrink:0; }
            .res-nav:hover { background:rgba(255,255,255,0.14); color:white; transform:scale(1.08); }
            .res-card-side { opacity:0.28; transition:opacity 0.35s; pointer-events:none; }
          `}</style>

          <div style={{ maxWidth: '72rem', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem', flexWrap: 'wrap', gap: '1.5rem', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(20px)', transition: 'opacity 0.7s ease, transform 0.7s ease' }}>
              <div>
                <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.22em', color: sageColor, fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1rem' }}>Testimonios</p>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.25rem,4vw,3.25rem)', fontWeight: 400, lineHeight: 1, letterSpacing: '-0.025em', color: 'white', maxWidth: '480px' }}>
                  Lo que dicen <em style={{ fontStyle: 'italic', color: accentColor }}>mis pacientes</em>
                </h2>
              </div>
              {/* Nav arrows */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="res-nav" onClick={() => go('left')}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button className="res-nav" onClick={() => go('right')}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
            </div>

            {/* Slider */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '1.5rem', alignItems: 'center', opacity: visible ? 1 : 0, transition: 'opacity 0.7s ease 0.2s' }}>

              {/* Prev card (ghost) */}
              <div className="res-card-side" style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '1.5rem', padding: '2rem', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, marginBottom: '1.5rem' }}>"{prev.texto.slice(0, 80)}…"</p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>{prev.nombre}</p>
              </div>

              {/* Main card */}
              <div style={{ ...slideStyle, background: 'rgba(255,255,255,0.06)', borderRadius: '2rem', padding: '2.5rem 2.5rem 2rem', border: '1px solid rgba(255,255,255,0.12)', position: 'relative', overflow: 'hidden' }}>
                {/* Quote mark */}
                <div style={{ position: 'absolute', top: '-0.5rem', left: '2rem', fontFamily: 'var(--font-display)', fontSize: '8rem', color: `${accentColor}18`, lineHeight: 1, userSelect: 'none', pointerEvents: 'none' }}>"</div>

                {/* Stars */}
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
                  {Array.from({ length: t.stars }).map((_, i) =>
              <svg key={i} width="16" height="16" viewBox="0 0 16 16" fill={accentColor}>
                      <path d="M8 1l1.9 3.8 4.2.6-3 3 .7 4.2L8 10.6l-3.8 2-.7-4.2-3-3 4.2-.6z" />
                    </svg>
              )}
                </div>

                <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.25rem', color: 'white', lineHeight: 1.55, marginBottom: '2rem', position: 'relative' }}>"{t.texto}"</p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  {/* Avatar initial */}
                  <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '50%', background: `${accentColor}33`, border: `1.5px solid ${accentColor}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.1rem', color: accentColor }}>{t.nombre[0]}</span>
                  </div>
                  <div>
                    <p style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '0.9rem', color: 'white', marginBottom: '0.1rem' }}>{t.nombre}</p>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.775rem', color: 'rgba(255,255,255,0.38)' }}>{t.rol}</p>
                  </div>
                </div>
              </div>

              {/* Next card (ghost) */}
              <div className="res-card-side" style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '1.5rem', padding: '2rem', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, marginBottom: '1.5rem' }}>"{next.texto.slice(0, 80)}…"</p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>{next.nombre}</p>
              </div>
            </div>

            {/* Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2.5rem' }}>
              {testimonios.map((_, i) =>
          <button key={i} className="res-dot"
          onClick={() => {if (!isAnimating) {setAnimDir(i > current ? 'right' : 'left');setIsAnimating(true);setTimeout(() => {setCurrent(i);setAnimDir(null);setIsAnimating(false);}, 380);}}}
          style={{ height: '4px', width: i === current ? '2rem' : '0.5rem', background: i === current ? accentColor : 'rgba(255,255,255,0.2)' }} />

          )}
            </div>

            {/* CTA */}
            <div style={{ marginTop: '3.5rem', textAlign: 'center', opacity: visible ? 1 : 0, transition: 'opacity 0.7s ease 0.4s' }}>
              <button onClick={onBook} className="pill-btn" style={{ background: accentColor, color: 'white', padding: '0.9rem 2.5rem', fontSize: '0.9375rem' }}>
                Quiero empezar <ArrowRight />
              </button>
            </div>
          </div>
        </section>);

}

/* ══════════════════════════════════════
   APP
══════════════════════════════════════ */
function App() {
  const tweakDefaults = /*EDITMODE-BEGIN*/{
    "overlayOpacity": 0.32,
    "accentColor": "#d4967a",
    "sageColor": "#8fb88a",
    "headingSize": 80,
    "navBlur": 8,
    "showScrollHint": true,
    "ctaText": "Comienza tu camino",
    "tagline": "Constanzia Nutricional"
  } /*EDITMODE-END*/;

  const [tweaks, setTweak] = useTweaks(tweakDefaults);
  const [bookOpen, setBookOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const ids = ['hero', 'servicios', 'sobre', 'proceso', 'resenas', 'contacto'];
    const obs = ids.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const o = new IntersectionObserver(([entry]) => {if (entry.isIntersecting) setActiveSection(id);}, { threshold: 0.25 });
      o.observe(el);return o;
    }).filter(Boolean);
    return () => obs.forEach((o) => o.disconnect());
  }, []);

  const WSP = 'https://wa.me/56961702934?text=Hola%20Constanza%2C%20me%20gustar%C3%ADa%20reservar%20una%20consulta%20%F0%9F%8C%BF';
  const openWSP = () => window.open(WSP, '_blank');

  return (
    <>
          <NavBar navBlur={tweaks.navBlur} sageColor={tweaks.sageColor} onBook={openWSP} activeSection={activeSection} />
          <FadeSection><HeroSection tweaks={tweaks} onBook={openWSP} /></FadeSection>
          <FadeSection><ServiciosSection onBook={openWSP} sageColor={tweaks.sageColor} accentColor={tweaks.accentColor} /></FadeSection>
          <TransformacionSection sageColor={tweaks.sageColor} accentColor={tweaks.accentColor} />
          <FadeSection><SobreSection sageColor={tweaks.sageColor} accentColor={tweaks.accentColor} /></FadeSection>
          <FadeSection><ProcesoSection onBook={openWSP} sageColor={tweaks.sageColor} accentColor={tweaks.accentColor} /></FadeSection>
          <FadeSection><ResenasSection onBook={openWSP} sageColor={tweaks.sageColor} accentColor={tweaks.accentColor} /></FadeSection>
          <FadeSection><ContactoSection onBook={openWSP} sageColor={tweaks.sageColor} accentColor={tweaks.accentColor} /></FadeSection>
          <BookingModal open={bookOpen} onClose={() => setBookOpen(false)} />
          <a href={WSP} target="_blank" rel="noopener noreferrer" aria-label="Contactar por WhatsApp"
            style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 999,
              width: '56px', height: '56px', borderRadius: '50%', background: '#25D366',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(37,211,102,0.4)', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(37,211,102,0.55)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,211,102,0.4)'; }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <path d="M14 2C7.373 2 2 7.373 2 14c0 2.11.554 4.09 1.52 5.8L2 26l6.37-1.49A11.94 11.94 0 0014 26c6.627 0 12-5.373 12-12S20.627 2 14 2z" fill="white"/>
              <path d="M14 3.8C8.366 3.8 3.8 8.366 3.8 14c0 1.97.548 3.81 1.5 5.38l.18.3-1.04 3.8 3.9-1.02.29.17A10.16 10.16 0 0014 24.2c5.634 0 10.2-4.566 10.2-10.2S19.634 3.8 14 3.8zm5.04 14.4c-.22.6-1.26 1.14-1.74 1.2-.44.06-.99.08-1.6-.1-.37-.11-.84-.27-1.44-.53-2.52-1.09-4.16-3.6-4.29-3.77-.13-.17-1.04-1.38-1.04-2.63 0-1.25.65-1.87.88-2.12.23-.25.5-.31.67-.31h.48c.15 0 .36-.06.56.43l.72 1.8c.07.17.04.37-.06.53l-.3.43-.22.27c.38.66 1.36 1.96 2.6 2.67 1.24.7 1.97.92 2.24 1.02.27.1.43.08.59-.05l.88-1.04c.17-.2.42-.23.63-.15l2.01.94c.59.28.59.28.44.88z" fill="#25D366"/>
            </svg>
          </a>
          <TweaksPanel>
            <TweakSection title="Video">
              <TweakSlider label="Overlay opacity" id="overlayOpacity" value={tweaks.overlayOpacity} min={0} max={0.8} step={0.01} onChange={(v) => setTweak('overlayOpacity', v)} />
            </TweakSection>
            <TweakSection title="Colores">
              <TweakColor label="Acento terracotta" id="accentColor" value={tweaks.accentColor} onChange={(v) => setTweak('accentColor', v)} />
              <TweakColor label="Sage / verde" id="sageColor" value={tweaks.sageColor} onChange={(v) => setTweak('sageColor', v)} />
            </TweakSection>
            <TweakSection title="Tipografía">
              <TweakSlider label="Heading hero (px)" id="headingSize" value={tweaks.headingSize} min={40} max={130} step={1} onChange={(v) => setTweak('headingSize', v)} />
            </TweakSection>
            <TweakSection title="Nav">
              <TweakSlider label="Blur nav (px)" id="navBlur" value={tweaks.navBlur} min={0} max={24} step={1} onChange={(v) => setTweak('navBlur', v)} />
            </TweakSection>
            <TweakSection title="Copy">
              <TweakText label="CTA hero" id="ctaText" value={tweaks.ctaText} onChange={(v) => setTweak('ctaText', v)} />
              <TweakText label="Tagline" id="tagline" value={tweaks.tagline} onChange={(v) => setTweak('tagline', v)} />
            </TweakSection>
            <TweakSection title="UI">
              <TweakToggle label="Scroll hint" id="showScrollHint" value={tweaks.showScrollHint} onChange={(v) => setTweak('showScrollHint', v)} />
            </TweakSection>
          </TweaksPanel>
        </>);

}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
