import './style.css';

const ui = document.getElementById('ui');
ui.innerHTML = '<div class="boot">MARSUPELI</div>';

if (new URLSearchParams(location.search).has('debug')) {
  window.__marsu = { ready: true };
}
