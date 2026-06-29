(function () {
  'use strict';

  function init() {
    Models.initDefaults();

    setupNavigation();

    Dashboard.init();
    Licencias.init();
    Trabajadores.init();

    refreshAll();
  }

  function setupNavigation() {
    document.querySelectorAll('.app-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.app-tab').forEach((t) => t.classList.remove('app-tab--active'));
        tab.classList.add('app-tab--active');

        document.querySelectorAll('.app-view').forEach((v) => v.classList.remove('app-view--active'));
        const target = document.getElementById(tab.dataset.view);
        if (target) target.classList.add('app-view--active');

        if (tab.dataset.view === 'viewLicencias') {
          Licencias._populateSelects();
          Licencias.render();
        }
      });
    });
  }

  function refreshAll() {
    Dashboard.render();
    if (document.getElementById('viewLicencias').classList.contains('app-view--active')) {
      Licencias._populateSelects();
      Licencias.render();
    }
  }

  // Trabajadores: header button opens list modal
  document.getElementById('btnNuevoTrabajador').addEventListener('click', () => {
    const overlay = document.getElementById('trabListOverlay');
    overlay.classList.add('modal-overlay--open');
    Trabajadores.render();
  });

  document.getElementById('trabListCancel').addEventListener('click', () => {
    document.getElementById('trabListOverlay').classList.remove('modal-overlay--open');
  });
  document.getElementById('trabListCancel2').addEventListener('click', () => {
    document.getElementById('trabListOverlay').classList.remove('modal-overlay--open');
  });
  document.getElementById('trabListOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('trabListOverlay')) {
      document.getElementById('trabListOverlay').classList.remove('modal-overlay--open');
    }
  });

  document.getElementById('btnNuevoTrabajadorDesdeLista').addEventListener('click', () => {
    Trabajadores.open();
  });

  document.addEventListener('data:change', () => {
    refreshAll();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
