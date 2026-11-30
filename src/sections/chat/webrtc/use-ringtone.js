import { useEffect, useRef } from 'react';

/**
 * Plays a looping ring sound while `active` is true, and stops it the moment
 * `active` becomes false (or the component unmounts).
 *
 * @param {string}  type    The type of ringtone ('incoming', 'outgoing', etc.).
 * @param {boolean} active  When true the sound plays on loop; when false it stops.
 * @param {object}  [opts]
 * @param {boolean} [opts.loop=true]
 * @param {number}  [opts.volume=1]   0..1
 *
 * Usage:
 *   useRingtone('incoming', isIncomingRinging);   // callee
 *   useRingtone('outgoing', isOutgoingRinging);   // caller
 */
export function useRingtone(type, active, { loop = true, volume = 1 } = {}) {
  const src = `/assets/sounds/${type}.mp3`;
  const audioRef = useRef(null);

  useEffect(() => {
    if (!active || !src) return undefined;

    const audio = new Audio(src);
    audio.loop = loop;
    audio.volume = volume;
    audioRef.current = audio;

    // Autoplay is allowed after a user gesture (e.g. the "Call" button click).
    // Incoming ringtones with no prior interaction on the page may be blocked —
    // the .catch() keeps that from throwing.
    audio.play().catch((err) => {
      console.warn('Ringtone could not autoplay:', err);
    });

    return () => {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      audioRef.current = null;
    };
  }, [active, src, loop, volume]);
}
