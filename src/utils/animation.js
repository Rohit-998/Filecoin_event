/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
import { explosion } from '../assets';

// Audio playback helper
export const playAudio = (clip) => {
  const audio = new Audio(clip);
  audio.volume = 0.6;
  audio.play().catch(() => {});
};

// Browser prefix utility
const prefixes = ['webkit', 'moz', 'ms', ''];
function prefixedEvent(element, type, callback) {
  for (let p = 0; p < prefixes.length; p++) {
    const eventType = prefixes[p] ? prefixes[p] + type : type.toLowerCase();
    element.addEventListener(eventType, callback, false);
  }
}

// Simple CSS transform helper
function transform($e, xValue, yValue, scaleValue, rotationValue, percent) {
  const x = xValue || 0;
  const y = yValue || 0;
  const scale = scaleValue || 1;
  const rotation = rotationValue || 0;
  const unit = percent ? '%' : 'px';
  const transformString = `translate(${x}${unit}, ${y}${unit}) scale(${scale}) rotate(${rotation}deg)`;

  $e.style.transform = transformString;
  $e.style.webkitTransform = transformString;
  $e.style.MozTransform = transformString;
}

// Creates one particle element
function createParticle(x, y, scale) {
  const $particle = document.createElement('i');
  const $sparcle = document.createElement('i');
  $particle.className = 'particle';
  $sparcle.className = 'sparcle';
  transform($particle, x, y, scale);
  $particle.appendChild($sparcle);
  return $particle;
}

// Handles particle explosion and cleanup
function explode($container) {
  const particles = [
    createParticle(0, 0, 1),
    createParticle(50, -15, 0.4),
    createParticle(50, -105, 0.2),
    createParticle(-10, -60, 0.8),
    createParticle(-10, 60, 0.4),
    createParticle(-50, -60, 0.2),
    createParticle(-50, -15, 0.75),
    createParticle(-100, -15, 0.4),
    createParticle(-100, -15, 0.2),
    createParticle(-100, -115, 0.2),
    createParticle(80, -15, 0.1),
  ];

  particles.forEach((particle) => {
    $container.appendChild(particle);
    prefixedEvent(particle, 'AnimationEnd', function () {
      const self = this;
      setTimeout(() => {
        if ($container.contains(self)) {
          $container.removeChild(self);
        }
      }, 100);
    });
  });

  // Schedule container removal after animation
  setTimeout(() => {
    if (document.body.contains($container)) {
      document.body.removeChild($container);
    }
  }, 2000);
}

// Creates grouped explosion containers
function explodeGroup(x, y, trans) {
  const $container = document.createElement('div');
  $container.className = 'container';
  $container.style.position = 'absolute';
  $container.style.top = `${y}px`;
  $container.style.left = `${x}px`;
  transform($container, trans.x, trans.y, trans.scale, trans.r, true);
  explode($container);
  return $container;
}

// Main exported sparkle explosion
export function sparcle(coords) {
  if (!coords) return;
  const explosions = [
    explodeGroup(coords.pageX, coords.pageY, { scale: 1, x: -50, y: -50, r: 0 }),
    explodeGroup(coords.pageX, coords.pageY, { scale: 0.5, x: -30, y: -50, r: 180 }),
    explodeGroup(coords.pageX, coords.pageY, { scale: 0.5, x: -50, y: -20, r: -90 }),
  ];

  requestAnimationFrame(() => {
    playAudio(explosion);
    explosions.forEach((boum, i) => {
      setTimeout(() => {
        if (document.body.contains(boum)) return;
        document.body.appendChild(boum);
      }, i * 100);
    });
  });
}
