'use client';

import { useFeedback, useSound } from '@sebald/blip-ui';
import { useEffect, useEffectEvent } from 'react';

import { MUSIC, duelCue } from '../lib/audio/music';
import type { SceneId } from '../lib/characters';
import type { DuelState, Side } from '../lib/duel';
import type { Step } from '../lib/stage';
import { VOICES } from './sounds';
import { useMusic, useSfx } from './use-sound';

interface DuelAudioOptions {
  state: DuelState;
  scene: SceneId;
  step: Step | undefined;
  demo: boolean;
  paused: boolean;
  fought: boolean;
  blow: boolean;
  called: boolean;
  won: boolean;
  struck: boolean;
  floored: boolean;
  burstShown: boolean;
  thrower: Side | null;
  ghostLine: string | null;
  bubble: boolean;
}

/** Coordinates duel music cues, momentum layers, pause ducking, and combat SFX */
export const useDuelAudio = ({
  state,
  scene,
  step,
  demo,
  paused,
  fought,
  blow,
  called,
  won,
  struck,
  floored,
  burstShown,
  thrower,
  ghostLine,
  bubble,
}: DuelAudioOptions) => {
  const {
    settings: sound,
    music,
    cut,
    layers,
    pause: setMusicPaused,
  } = useSound();
  const effect = useSfx();
  const feedback = useFeedback();

  useMusic(
    demo || state.phase === 'end'
      ? undefined
      : duelCue({
          scene,
          boss: state.boss,
          exchangesWon: state.stats.exchangesWon,
        }),
  );

  useEffect(() => {
    if (!demo) layers(state.momentum.player);
  }, [demo, layers, state.momentum.player]);

  useEffect(() => {
    if (demo) return;
    setMusicPaused(paused);
    return () => setMusicPaused(false);
  }, [demo, paused, setMusicPaused]);

  useEffect(() => {
    if (!blow) return;
    cut();
    if (!fought) effect('hit');
  }, [blow, cut, effect, fought]);

  // The music switch as it is when the duel is called, not again on a flip
  const jingle = useEffectEvent((playerWon: boolean) => {
    if (sound.music) music(MUSIC[playerWon ? 'win' : 'lose']);
    else effect(playerWon ? 'win' : 'lose');
  });
  useEffect(() => {
    if (called) jingle(won);
  }, [called, won]);

  const flinching =
    !demo &&
    state.phase === 'resolve' &&
    state.outcome !== null &&
    (fought ? struck : step?.kind === 'reveal' || step?.kind === 'beat');

  useEffect(() => {
    if (floored && !demo) effect('thud');
  }, [floored, demo, effect]);

  const fastCounter =
    state.outcome?.fast === true &&
    state.outcome.winner === 'player' &&
    state.exchange?.by === 'opponent' &&
    state.setup.slot.silence !== null;

  useEffect(() => {
    if (!flinching) return;
    effect('hit');
    if (fastCounter) effect('fast');
  }, [flinching, fastCounter, state.exchanges, effect]);

  const micDropSaid =
    !demo && burstShown && step?.kind === 'line' && step.speaker === thrower;
  useEffect(() => {
    if (micDropSaid) effect('micDrop');
  }, [micDropSaid, state.exchanges, effect]);

  const ghostSpeaks = !demo && bubble;
  useEffect(() => {
    if (ghostSpeaks && ghostLine) feedback('type', ghostLine, VOICES.ghost);
  }, [ghostSpeaks, ghostLine, feedback]);
};
