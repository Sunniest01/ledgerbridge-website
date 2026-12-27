(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const languageButtons = $$('[data-language]');
  const menuButton = $('.menu-toggle');
  const menu = $('#main-nav');
  const dialogue = $('#service-dialog');
  const dialogueBody = $('#dialog-body');
  const form = $('#inquiry-form');
  const status = $('#form-status');
  let language = 'en';
  const translations = {
    en: {
      title: 'LedgerBridge Thailand | Accounting, Tax & Thai–English Translation',
      description: 'Bilingual accounting, tax, translation, interpretation and government document support for businesses and individuals in Thailand.',
      switch: 'Switch to Thai', open: 'Open navigation', close: 'Close navigation', closeDialog: 'Close service details',
      enquiry: 'Gmail should open with the enquiry ready. Review the message and send it when ready. If a new window is blocked, contact ledgerbridge.acc@gmail.com directly.'
    },
    th: {
      title: 'LedgerBridge Thailand | บริการบัญชี ภาษี แปลและล่าม',
      description: 'บริการจัดทำบัญชี ให้คำปรึกษาภาษี แปลเอกสาร ล่าม และประสานงานเอกสารราชการในประเทศไทย สำหรับธุรกิจและบุคคลทั่วไป',
      switch: 'เปลี่ยนเป็นภาษาอังกฤษ', open: 'เปิดเมนู', close: 'ปิดเมนู', closeDialog: 'ปิดรายละเอียดบริการ',
      enquiry: 'กรุณาตรวจสอบข้อความใน Gmail ก่อนกดส่ง หาก Gmail ไม่เปิดขึ้นมา คุณสามารถส่งอีเมลถึงเราได้โดยตรงที่ ledgerbridge.acc@gmail.com'
    }
  };
  function translate(root = document) {
    $$('[data-en][data-th]', root).forEach(el => { el.textContent = el.dataset[language]; });
    $$('[data-placeholder-en][data-placeholder-th]', root).forEach(el => {
      el.placeholder = language === 'th' ? el.dataset.placeholderTh : el.dataset.placeholderEn;
    });
  }
  function applyLanguage(next, updateUrl = false) {
    language = next === 'th' ? 'th' : 'en';
    document.documentElement.lang = language;
    translate();
    document.title = translations[language].title;
    $('meta[name="description"]').content = translations[language].description;
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    menuButton.setAttribute('aria-label', translations[language][menuButton.getAttribute('aria-expanded') === 'true' ? 'close' : 'open']);
    $('.dialog-close').setAttribute('aria-label', translations[language].closeDialog);
    status.textContent = '';
    try { localStorage.setItem('ledgerbridge-language', language); } catch {}
    if (updateUrl) {
      try {
        const url = new URL(location.href);
        url.searchParams.set('lang', language);
        history.replaceState(null, '', url);
      } catch {}
    }
  }
  let stored;
  try { stored = localStorage.getItem('ledgerbridge-language'); } catch {}
  const requested = new URLSearchParams(location.search).get('lang');
  const initial = ['en','th'].includes(requested) ? requested : ['en','th'].includes(stored) ? stored : (navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en';
  languageButtons.forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.language, true)));
  applyLanguage(initial);
  // Add the official account URLs when they are ready. Keep empty until then.
  const socialProfiles = { facebook: '', linkedin: '', line: '' };
  $$('[data-social-platform]').forEach(link => {
    const url = socialProfiles[link.dataset.socialPlatform];
    if (url && /^https:\/\//i.test(url)) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.removeAttribute('aria-disabled');
      link.querySelector('.social-pending')?.remove();
    }
  });
  $('#year').textContent = new Date().getFullYear();
  function setMenu(open) {
    menu.dataset.open = String(open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', translations[language][open ? 'close' : 'open']);
  }
  menuButton.addEventListener('click', () => setMenu(menu.dataset.open !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.dataset.open === 'true') { setMenu(false); menuButton.focus(); } });
  $$('[data-service]').forEach(button => button.addEventListener('click', () => {
    const template = document.getElementById('details-' + button.dataset.service);
    if (!template) return;
    dialogueBody.replaceChildren(template.content.cloneNode(true));
    translate(dialogueBody);
    dialogue.showModal();
    $('.dialog-close').focus();
    const link = $('.inquire-link', dialogueBody);
    link.addEventListener('click', () => {
      form.elements.service.value = link.dataset.select;
      dialogue.close();
      setTimeout(() => form.elements.service.focus({preventScroll: true}), 100);
    });
  }));
  $('.dialog-close').addEventListener('click', () => dialogue.close());
  dialogue.addEventListener('click', e => { if (e.target === dialogue) { const r = dialogue.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialogue.close(); } });
  $('#copy-phone').addEventListener('click', async () => {
    const phoneStatus = $('#phone-status');
    try {
      await navigator.clipboard.writeText('+66825453235');
      phoneStatus.textContent = language === 'th' ? 'คัดลอกหมายเลขแล้ว' : 'Phone number copied.';
    } catch {
      phoneStatus.textContent = language === 'th' ? 'กรุณาคัดลอกหมายเลข +66 (0) 82 545 3235 ด้วยตนเอง' : 'Please copy +66 (0) 82 545 3235 manually.';
    }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const subject = 'LedgerBridge enquiry: ' + fields.get('service');
    const message = [
      'Service: ' + fields.get('service'),
      'Name: ' + fields.get('name'),
      'Company: ' + (fields.get('company') || '-'),
      'Email: ' + fields.get('email'),
      'Phone: ' + fields.get('phone'),
      '',
      'Message:',
      fields.get('message')
    ].join('\n');
    status.textContent = translations[language].enquiry;
    window.open('https://mail.google.com/mail/?view=cm&fs=1&to=ledgerbridge.acc@gmail.com&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
  });
})();