let count = 0;

export function help(term: string, description: string) {
  const id = `help-${++count}`;
  return `<button type="button" class="help-trigger" aria-label="Ajuda sobre ${term}" aria-describedby="${id}" aria-controls="help-bubble" aria-expanded="false"><span aria-hidden="true">?</span></button><span id="${id}" hidden>${description}</span>`;
}

export function mountHelp() {
  const bubble = document.createElement('div');
  bubble.id = 'help-bubble';
  bubble.hidden = true;
  bubble.setAttribute('aria-hidden', 'true');
  document.body.append(bubble);

  let active: HTMLButtonElement | undefined;
  let pinned = false;
  let dismissTimer: number | undefined;

  function hide() {
    window.clearTimeout(dismissTimer);
    active?.setAttribute('aria-expanded', 'false');
    active = undefined;
    pinned = false;
    bubble.hidden = true;
  }

  function position() {
    if (!active) return;
    const anchor = active.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    if (!anchor.width || anchor.bottom < 0 || anchor.top > height) {
      hide();
      return;
    }
    const gap = 8;
    const left = Math.min(width - bubble.offsetWidth - gap, Math.max(gap, anchor.right - bubble.offsetWidth));
    const below = anchor.bottom + gap;
    const top = below + bubble.offsetHeight <= height - gap
      ? below
      : Math.max(gap, anchor.top - gap - bubble.offsetHeight);
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;
  }

  function show(button: HTMLButtonElement, pin = false) {
    window.clearTimeout(dismissTimer);
    const description = document.getElementById(button.getAttribute('aria-describedby')!);
    if (!description) return;
    if (active !== button) {
      active?.setAttribute('aria-expanded', 'false');
      pinned = false;
    }
    active = button;
    pinned ||= pin;
    bubble.textContent = description.textContent;
    bubble.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    position();
  }

  function dismissHover() {
    window.clearTimeout(dismissTimer);
    dismissTimer = window.setTimeout(() => {
      if (!pinned && !active?.matches(':focus-visible')) hide();
    }, 140);
  }

  document.querySelectorAll<HTMLButtonElement>('.help-trigger').forEach(button => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && (!pinned || active === button)) show(button);
    });
    button.addEventListener('pointerleave', dismissHover);
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) show(button);
    });
    button.addEventListener('blur', () => {
      if (active === button && !pinned) hide();
    });
    button.addEventListener('click', () => {
      if (button === active && pinned) hide();
      else show(button, true);
    });
  });

  bubble.addEventListener('pointerenter', () => window.clearTimeout(dismissTimer));
  bubble.addEventListener('pointerleave', dismissHover);
  document.addEventListener('pointerdown', event => {
    if (event.target instanceof Element && !event.target.closest('.help-trigger, #help-bubble')) hide();
  });
  document.addEventListener('focusin', event => {
    if (active && event.target !== active) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) hide();
  });
  window.addEventListener('scroll', position, { passive: true, capture: true });
  window.addEventListener('resize', position);
}
