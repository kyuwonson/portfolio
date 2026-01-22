(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const navToggle = $('[data-nav-toggle]');
  const navMenu = $('[data-nav-menu]');
  const header = $('[data-header]');

  function setNavOpen(nextOpen) {
    document.body.classList.toggle('nav-open', nextOpen);
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(nextOpen));
      const sr = navToggle.querySelector('.sr-only');
      if (sr) sr.textContent = nextOpen ? '메뉴 닫기' : '메뉴 열기';
    }
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = document.body.classList.contains('nav-open');
      setNavOpen(!isOpen);
    });

    // 메뉴 항목 클릭 시 닫기
    $$('.nav-menu a').forEach((a) => {
      a.addEventListener('click', () => setNavOpen(false));
    });

    // 바깥 클릭 시 닫기
    document.addEventListener('click', (e) => {
      if (!document.body.classList.contains('nav-open')) return;
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (navMenu.contains(target) || navToggle.contains(target)) return;
      setNavOpen(false);
    });

    // ESC 닫기
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setNavOpen(false);
    });

    // 리사이즈 시(데스크톱 전환) 상태 정리
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) setNavOpen(false);
    });
  }

  // 헤더 높이만큼 스크롤 마진 적용(앵커 이동 시 제목이 가려지지 않게)
  const headerHeight = header ? header.getBoundingClientRect().height : 68;
  $$('section[id]').forEach((sec) => {
    sec.style.scrollMarginTop = `${headerHeight + 16}px`;
  });

  // 연도 자동
  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Contact form: 데모 검증/피드백
  const form = $('[data-contact-form]');
  const note = $('[data-form-note]');

  const validators = {
    name: (v) => (v.trim().length >= 2 ? '' : '이름은 2글자 이상 입력해 주세요.'),
    email: (v) => {
      const value = v.trim();
      if (!value) return '이메일을 입력해 주세요.';
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      return ok ? '' : '이메일 형식이 올바르지 않아요.';
    },
    message: (v) => (v.trim().length >= 10 ? '' : '메시지는 10자 이상 작성해 주세요.'),
  };

  function setFieldError(name, msg) {
    const el = $(`[data-error-for="${name}"]`);
    if (el) el.textContent = msg || '';
    const input = $(`#${name}`);
    if (input) {
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && el && el.id) input.setAttribute('aria-describedby', el.id);
      if (!msg) input.removeAttribute('aria-describedby');
    }
  }

  function validateAll() {
    if (!form) return false;
    const fd = new FormData(form);
    let ok = true;
    for (const key of Object.keys(validators)) {
      const value = String(fd.get(key) ?? '');
      const msg = validators[key](value);
      setFieldError(key, msg);
      if (msg) ok = false;
    }
    return ok;
  }

  if (form) {
    // 입력 중 실시간(부드럽게) 검증
    ['name', 'email', 'message'].forEach((id) => {
      const input = $(`#${id}`);
      if (!input) return;
      input.addEventListener('input', () => {
        const msg = validators[id](input.value);
        setFieldError(id, msg);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (note) note.textContent = '';

      const ok = validateAll();
      if (!ok) {
        if (note) note.textContent = '입력값을 확인해 주세요.';
        const firstInvalid = $('[aria-invalid="true"]', form);
        if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
        return;
      }

      // 데모: 실제 전송은 하지 않고 성공 UX만 제공
      form.reset();
      ['name', 'email', 'message'].forEach((id) => setFieldError(id, ''));
      if (note) note.textContent = '메시지 전송(데모) 완료! 곧 답장드릴게요.';
    });
  }
})();

