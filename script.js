'use strict';

const navigation = [...document.querySelectorAll('.site-header nav a[href^="#"]')];
const chapters = navigation.map(link => document.getElementById(link.hash.slice(1)));
const header = document.querySelector('.site-header');
const progress = document.querySelector('.progress');
let active = -1;
let frame = 0;
let stickyOffset = -1;

function measureHeader() {
  const height = getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
  if (height !== stickyOffset) {
    stickyOffset = height;
    document.documentElement.style.setProperty('--sticky-offset', `${height}px`);
  }
}

function updateReading() {
  frame = 0;
  const scroller = document.scrollingElement;
  const distance = scroller.scrollHeight - scroller.clientHeight;
  const atEnd = distance > 0 && scroller.scrollTop > 0 && distance - scroller.scrollTop <= 1;
  const fraction = distance > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / distance)) : 0;
  progress.style.transform = `scaleX(${atEnd ? 1 : fraction})`;
  const readingLine = stickyOffset + Math.max(18, Math.min(72, (scroller.clientHeight - stickyOffset) * .12));
  let next = 0;
  chapters.forEach((chapter, index) => {
    if (chapter.getBoundingClientRect().top <= readingLine) next = index;
  });
  if (atEnd) next = chapters.length - 1;
  if (active !== next) {
    navigation.forEach((link, index) => {
      if (index === next) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    active = next;
  }
}

function scheduleReading() {
  if (!frame) frame = requestAnimationFrame(updateReading);
}

window.addEventListener('scroll', scheduleReading, { passive: true });
function updateLayout() {
  measureHeader();
  scheduleReading();
}

window.addEventListener('resize', updateLayout);
window.addEventListener('pageshow', updateLayout);
window.addEventListener('hashchange', scheduleReading);
if ('ResizeObserver' in window) {
  const layoutObserver = new ResizeObserver(updateLayout);
  layoutObserver.observe(document.body);
  layoutObserver.observe(header);
}
updateLayout();

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const items = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (!motionPreference.matches && !target.matches(':focus-within')) target.classList.add('is-entering');
    });
  }, { rootMargin: '0px 0px -22px 0px' });
  items.forEach(item => {
    const finish = () => item.classList.remove('is-entering');
    item.addEventListener('animationend', finish);
    item.addEventListener('focusin', finish);
    if (item.getBoundingClientRect().top < window.innerHeight) return;
    observer.observe(item);
  });
  motionPreference.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    items.forEach(item => item.classList.remove('is-entering'));
  });
}

document.querySelectorAll('[data-image-switch]').forEach(figure => {
  const controls = figure.querySelector('.image-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const images = [...figure.querySelectorAll('[data-view]')];
  const announcement = figure.querySelector('[role="status"]');
  const caption = figure.querySelector('[data-image-caption]');
  const defaultCaption = caption?.textContent;

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const image = images.find(item => item.dataset.view === button.dataset.image);
      if (!image.complete || image.naturalWidth === 0) {
        announcement.textContent = '画面尚未载入，请稍后再试。';
        if (image.complete) announcement.textContent = '画面载入失败，请刷新页面重试。';
        return;
      }
      images.forEach(item => { item.hidden = item !== image; });
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      if (caption) caption.textContent = image.dataset.caption || defaultCaption;
      announcement.textContent = image.alt;
    });
  }
  controls.hidden = false;
});

const storageKey = 'after-repair.personal-entry.v1';
const form = document.getElementById('record-form');
const input = document.getElementById('record-input');
const status = document.getElementById('record-status');
const warning = document.getElementById('record-warning');
const error = document.getElementById('record-error');
const saved = document.getElementById('saved-record');
const savedText = document.getElementById('saved-text');
const deleteButton = document.getElementById('delete-record');

function renderRecord(text) {
  savedText.textContent = text;
  saved.hidden = !text;
}

try {
  renderRecord(localStorage.getItem(storageKey) || '');
} catch {
  warning.textContent = '无法读取之前保存的记录。若浏览器限制了本地存储，请检查网站数据设置后刷新。';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = '';
  error.textContent = '';
  const text = input.value.trim();
  if (!text) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'record-help record-warning record-error');
    error.textContent = '请先写下一件想留下的旧物。';
    input.focus();
    return;
  }
  input.removeAttribute('aria-invalid');
  input.setAttribute('aria-describedby', 'record-help record-warning');
  try {
    localStorage.setItem(storageKey, text);
    renderRecord(text);
    input.value = '';
    warning.textContent = '';
    status.textContent = '记录已保存在当前浏览器。';
  } catch {
    error.textContent = '未能保存。浏览器可能限制了本地存储，或存储空间不足。输入已保留，建议先复制备份再重试。';
  }
});

input.addEventListener('input', () => {
  if (input.hasAttribute('aria-invalid')) {
    input.removeAttribute('aria-invalid');
    input.setAttribute('aria-describedby', 'record-help record-warning');
    error.textContent = '';
  }
});

deleteButton.addEventListener('click', () => {
  status.textContent = '';
  error.textContent = '';
  try {
    localStorage.removeItem(storageKey);
    renderRecord('');
    status.textContent = '已删除我的记录。';
    input.focus();
  } catch {
    error.textContent = '未能删除，记录仍显示在此。请检查浏览器的网站数据设置后重试。';
  }
});