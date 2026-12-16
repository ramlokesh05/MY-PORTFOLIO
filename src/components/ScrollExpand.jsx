'use client';

import { useCallback, useEffect, useRef } from 'react';

import './ScrollExpand.css';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

const ScrollExpand = ({
  src = '',
  mediaType = 'image',
  poster = '',
  alt = '',
  title = '',
  scrollHint = '',
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  scrollDistance = 1.2,
  holdDistance = 0.35,
  smoothing = 0.1,
  overlayScrim = 0.45,
  useWindowScroll = false,
  enabled = true,
  anchorRef = null,
  underlay = null,
  anchorTargetOffset,
  anchorTargetId,
  children,
  className = '',
  style,
  ...rest
}) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const underlayRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const titleRef = useRef(null);
  const overlayRef = useRef(null);
  const scrimRef = useRef(null);
  const hintRef = useRef(null);
  const anchorBoxRef = useRef(null);

  const propsRef = useRef({
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
    anchorRef
  });

  useEffect(() => {
    propsRef.current = {
      startWidth,
      startHeight,
      startRadius,
      endRadius,
      mediaZoom,
      scrollDistance,
      holdDistance,
      smoothing,
      overlayScrim,
      useWindowScroll,
      enabled,
      anchorRef
    };
  });

  const applyProgress = useCallback(p => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    const stage = stageRef.current;
    if (!frame || !media || !stage) return;
    const c = propsRef.current;

    const e = smoothstep(0, 1, p);
    const box = anchorBoxRef.current;

    if (box) {
      const stageW = stage.clientWidth;
      const stageH = stage.clientHeight;
      const top = box.top * (1 - e);
      const left = box.left * (1 - e);
      const width = box.width + (stageW - box.width) * e;
      const height = box.height + (stageH - box.height) * e;
      const r = c.startRadius + (c.endRadius - c.startRadius) * e;

      frame.style.top = `${top.toFixed(2)}px`;
      frame.style.left = `${left.toFixed(2)}px`;
      frame.style.width = `${width.toFixed(2)}px`;
      frame.style.height = `${height.toFixed(2)}px`;
      frame.style.borderRadius = `${r.toFixed(2)}px`;
      frame.style.opacity = p <= 0.002 ? '0' : `${Math.min(1, smoothstep(0.002, 0.04, p))}`;
      frame.style.pointerEvents = p > 0.65 ? 'auto' : 'none';
    } else {
      const w = c.startWidth + (100 - c.startWidth) * e;
      const h = c.startHeight + (100 - c.startHeight) * e;
      const ix = Math.max(0, (100 - w) / 2);
      const iy = Math.max(0, (100 - h) / 2);
      const r = c.startRadius + (c.endRadius - c.startRadius) * e;
      frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;
    }

    media.style.transform = `scale(${c.mediaZoom + (1 - c.mediaZoom) * e})`;

    if (underlayRef.current) {
      const fade = smoothstep(0.02, 0.42, p);
      underlayRef.current.style.opacity = `${1 - fade}`;
      underlayRef.current.style.transform = `translate3d(0, ${-32 * fade}px, 0)`;
      underlayRef.current.style.pointerEvents = p > 0.08 ? 'none' : 'auto';
    }

    if (scrimRef.current) scrimRef.current.style.opacity = `${c.overlayScrim * e}`;

    if (titleRef.current) {
      if (box) {
        const inn = smoothstep(0.32, 0.52, p);
        const out = smoothstep(0.62, 0.85, p);
        titleRef.current.style.opacity = `${inn * (1 - out)}`;
        titleRef.current.style.transform = `translate3d(0, ${(1 - inn) * 18 - 28 * out}px, 0) scale(${1 + 0.05 * out})`;
      } else {
        const out = smoothstep(0.4, 0.88, p);
        titleRef.current.style.opacity = `${1 - out}`;
        titleRef.current.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`;
      }
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, p);
      hintRef.current.style.opacity = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`;
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, p);
      overlayRef.current.style.opacity = `${inn}`;
      overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`;
      overlayRef.current.style.pointerEvents = p > 0.65 ? 'auto' : 'none';
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    const measure = () => {
      const c = propsRef.current;
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`;

      const anchorEl = c.anchorRef?.current;
      if (anchorEl) {
        const stageRect = stage.getBoundingClientRect();
        const anchorRect = anchorEl.getBoundingClientRect();
        anchorBoxRef.current = {
          top: anchorRect.top - stageRect.top,
          left: anchorRect.left - stageRect.left,
          width: anchorRect.width,
          height: anchorRect.height
        };
      } else {
        anchorBoxRef.current = null;
      }

      const w = root.clientWidth || stageH;
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.07125, 19, 79.8)}px`);
    };

    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    const tick = () => {
      const c = propsRef.current;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);
    if (anchorRef?.current) ro.observe(anchorRef.current);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [applyProgress, useWindowScroll, anchorRef]);

  const media =
    mediaType === 'video' ? (
      <video
        ref={mediaRef}
        className="scroll-expand__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
      />
    ) : (
      <img ref={mediaRef} className="scroll-expand__media" src={src} alt={alt} draggable={false} />
    );

  const isAnchored = Boolean(anchorRef);

  return (
    <div
      ref={rootRef}
      className={`scroll-expand ${useWindowScroll ? '' : 'scroll-expand--scroller'} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="scroll-expand__track">
        {anchorTargetId && (
          <div
            id={anchorTargetId}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 w-px h-px"
            style={{ top: anchorTargetOffset ?? `${scrollDistance * 100}vh` }}
          />
        )}
        <div ref={stageRef} className="scroll-expand__stage">
          {underlay && (
            <div ref={underlayRef} className="scroll-expand__underlay">
              {underlay}
            </div>
          )}
          <div
            ref={frameRef}
            className={`scroll-expand__frame ${isAnchored ? 'scroll-expand__frame--anchored' : ''}`}
          >
            {media}
            <div ref={scrimRef} className="scroll-expand__scrim" />
            {children ? (
              <div ref={overlayRef} className="scroll-expand__overlay">
                {children}
              </div>
            ) : null}
          </div>
          {title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}
          {scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ScrollExpand;
