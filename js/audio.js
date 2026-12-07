/* ESPEJOS DE NIEBLA — control de audio compartido */
(() => {
  const button = document.getElementById('botonSonido');
  const audio = document.getElementById('audioAmbiente');
  if (!button || !audio) return;

  const config = window.ESPEJOS_CONFIG || {};
  const storageKey = 'espejos-audio-enabled';
  const saved = (() => {
    try { return sessionStorage.getItem(storageKey) === 'true'; }
    catch (_) { return false; }
  })();
  const savedPosition = (() => {
    try { return Number(sessionStorage.getItem('espejos-audio-position')) || 0; }
    catch (_) { return 0; }
  })();

  if (config.audio) audio.src = config.audio;
  audio.loop = true;
  audio.addEventListener('loadedmetadata', () => {
    if (savedPosition > 0 && Number.isFinite(audio.duration) && audio.duration > 0) {
      try { audio.currentTime = savedPosition % audio.duration; } catch (_) {}
    }
  }, { once: true });

  window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem('espejos-audio-position', String(audio.currentTime || 0)); }
    catch (_) {}
  });

  const render = (enabled) => {
    button.classList.toggle('sonido-activo', enabled);
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', enabled ? 'Desactivar sonido' : 'Activar sonido');
    button.title = enabled ? 'Desactivar sonido' : 'Activar sonido';
  };

  const save = (enabled) => {
    try { sessionStorage.setItem(storageKey, String(enabled)); } catch (_) {}
  };

  const activate = async () => {
    try {
      await audio.play();
      render(true);
      save(true);
    } catch (error) {
      render(false);
      save(false);
      console.info('El navegador no permitió reproducir el audio. Pulsa el botón para intentarlo de nuevo.', error);
    }
  };

  button.addEventListener('click', () => {
    const enabled = button.getAttribute('aria-pressed') === 'true';
    if (enabled) {
      audio.pause();
      render(false);
      save(false);
    } else {
      activate();
    }
  });

  audio.addEventListener('error', () => {
    button.disabled = true;
    button.classList.add('sonido-no-disponible');
    button.setAttribute('aria-label', 'Audio no disponible');
    button.title = 'No se pudo cargar el archivo de audio';
    render(false);
    button.disabled = true;
  });

  render(saved);
  if (saved) activate();
})();
