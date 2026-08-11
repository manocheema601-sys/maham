document.addEventListener('DOMContentLoaded', () => {
  // Correct Passcode Configuration (Set to 1226 for Birthday Date)
  const CORRECT_PASSCODE = '1226';
  let enteredPasscode = '';

  // DOM Elements - Screens
  const screenPasscode = document.getElementById('screen-passcode');
  const screenConfirm = document.getElementById('screen-confirm');
  const screenGifts = document.getElementById('screen-gifts');

  // DOM Elements - Modals
  const modalWrongPasscode = document.getElementById('modal-wrong-passcode');
  const modalHowDareYou = document.getElementById('modal-how-dare-you');
  const modalGift1 = document.getElementById('modal-gift-1');
  const modalGift2 = document.getElementById('modal-gift-2');
  const modalGift3 = document.getElementById('modal-gift-3');

  // DOM Elements - Buttons
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const btnTryAgainPasscode = document.getElementById('btn-try-again-passcode');
  const btnTryAgainConfirm = document.getElementById('btn-try-again-confirm');
  
  // Audio Player Elements
  const bgAudio = document.getElementById('bg-audio');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const vinylDisc = document.getElementById('vinyl-disc');
  const visualizer = document.getElementById('visualizer');

  // Initialize Floating Background Particles
  initFloatingParticles();

  // PASSCODE KEYPAD LOGIC
  const numButtons = document.querySelectorAll('.num-btn[data-key]');
  const btnClear = document.getElementById('btn-clear');
  const btnSubmit = document.getElementById('btn-submit');

  numButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (enteredPasscode.length < 4) {
        enteredPasscode += btn.getAttribute('data-key');
        updatePasscodeDisplay();
        if (enteredPasscode.length === 4) {
          setTimeout(verifyPasscode, 250);
        }
      }
    });
  });

  btnClear.addEventListener('click', () => {
    enteredPasscode = '';
    updatePasscodeDisplay();
  });

  btnSubmit.addEventListener('click', () => {
    verifyPasscode();
  });

  // Physical Keyboard Support
  document.addEventListener('keydown', (e) => {
    if (screenPasscode.classList.contains('active')) {
      if (e.key >= '0' && e.key <= '9') {
        if (enteredPasscode.length < 4) {
          enteredPasscode += e.key;
          updatePasscodeDisplay();
          if (enteredPasscode.length === 4) {
            setTimeout(verifyPasscode, 250);
          }
        }
      } else if (e.key === 'Backspace') {
        enteredPasscode = enteredPasscode.slice(0, -1);
        updatePasscodeDisplay();
      } else if (e.key === 'Enter') {
        verifyPasscode();
      }
    }
  });

  function updatePasscodeDisplay() {
    for (let i = 0; i < 4; i++) {
      const digitBox = document.getElementById(`digit-${i}`);
      if (i < enteredPasscode.length) {
        digitBox.textContent = '💖';
        digitBox.classList.add('filled');
      } else {
        digitBox.textContent = '';
        digitBox.classList.remove('filled');
      }
    }
  }

  function verifyPasscode() {
    if (enteredPasscode === CORRECT_PASSCODE || enteredPasscode === '1226') {
      // Correct Passcode! Move to Confirmation Screen
      switchScreen(screenPasscode, screenConfirm);
      triggerConfetti();
    } else {
      // Wrong Passcode! Trigger Reaction Modal
      openModal(modalWrongPasscode);
    }
  }

  btnTryAgainPasscode.addEventListener('click', () => {
    closeModal(modalWrongPasscode);
    enteredPasscode = '';
    updatePasscodeDisplay();
  });

  // CONFIRMATION SCREEN LOGIC
  btnYes.addEventListener('click', () => {
    switchScreen(screenConfirm, screenGifts);
    triggerConfetti();
    playAudio();
  });

  btnNo.addEventListener('click', () => {
    openModal(modalHowDareYou);
  });

  btnTryAgainConfirm.addEventListener('click', () => {
    closeModal(modalHowDareYou);
  });

  // GIFT HUB LOGIC
  document.getElementById('gift-1-btn').addEventListener('click', () => {
    openModal(modalGift1);
    triggerConfetti();
  });

  document.getElementById('gift-2-btn').addEventListener('click', () => {
    openModal(modalGift2);
    triggerConfetti();
    playAudio();
  });

  document.getElementById('gift-3-btn').addEventListener('click', () => {
    openModal(modalGift3);
    triggerConfetti();
  });

  // CLOSE MODAL HANDLERS
  document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-overlay');
      if (modal) closeModal(modal);
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
      }
    });
  });

  // PHOTO UPDATE HELPER
  const btnUpdatePhotos = document.getElementById('btn-update-photos');
  if (btnUpdatePhotos) {
    btnUpdatePhotos.addEventListener('click', () => {
      const url1 = document.getElementById('input-photo1').value.trim();
      const url2 = document.getElementById('input-photo2').value.trim();
      if (url1) document.getElementById('img-photo-1').src = url1;
      if (url2) document.getElementById('img-photo-2').src = url2;
      alert('Photos updated successfully! 📸✨');
    });
  }

  // AUDIO PLAYER ('UNTIL I FOUND YOU') LOGIC
  let isPlaying = false;

  playPauseBtn.addEventListener('click', () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  });

  function playAudio() {
    bgAudio.play().then(() => {
      isPlaying = true;
      updatePlayerUI(true);
    }).catch(err => {
      console.log('Audio autoplay blocked, user interaction required', err);
      // Synthesize fallback music melody via Web Audio API if stream fails
      startSynthMelody();
      isPlaying = true;
      updatePlayerUI(true);
    });
  }

  function pauseAudio() {
    bgAudio.pause();
    stopSynthMelody();
    isPlaying = false;
    updatePlayerUI(false);
  }

  function updatePlayerUI(playing) {
    if (playing) {
      playPauseBtn.textContent = '⏸';
      vinylDisc.classList.add('playing');
      visualizer.classList.add('playing');
    } else {
      playPauseBtn.textContent = '▶';
      vinylDisc.classList.remove('playing');
      visualizer.classList.remove('playing');
    }
  }

  // Web Audio Synth Fallback (Ensures romantic music always plays smoothly)
  let synthInterval = null;
  let audioCtx = null;

  function startSynthMelody() {
    if (synthInterval) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
    const notes = [261.63, 329.63, 392.00, 523.25, 440.00, 349.23];
    let step = 0;

    synthInterval = setInterval(() => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.2);
      step++;
    }, 600);
  }

  function stopSynthMelody() {
    if (synthInterval) {
      clearInterval(synthInterval);
      synthInterval = null;
    }
    if (audioCtx) {
      audioCtx.close();
      audioCtx = null;
    }
  }

  // SCREEN SWITCH HELPER
  function switchScreen(fromScreen, toScreen) {
    fromScreen.classList.remove('active');
    setTimeout(() => {
      toScreen.classList.add('active');
    }, 150);
  }

  // MODAL HELPERS
  function openModal(modal) {
    modal.classList.add('active');
  }

  function closeModal(modal) {
    modal.classList.remove('active');
  }

  // CONFETTI EFFECT
  function triggerConfetti() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff758f', '#c9184a', '#ffb703', '#fef08a', '#e9d5ff']
      });
    }
  }

  // FLOATING PARTICLES SYSTEM
  function initFloatingParticles() {
    const bg = document.getElementById('floating-bg');
    const particleTypes = ['💖', '🌸', '✨', '🎀', '⭐', '🎂', '💌'];

    for (let i = 0; i < 25; i++) {
      const particle = document.createElement('div');
      particle.className = 'floating-particle';
      particle.textContent = particleTypes[Math.floor(Math.random() * particleTypes.length)];
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.animationDuration = `${6 + Math.random() * 8}s`;
      particle.style.animationDelay = `${Math.random() * 5}s`;
      particle.style.fontSize = `${16 + Math.random() * 20}px`;
      bg.appendChild(particle);
    }
  }
});
