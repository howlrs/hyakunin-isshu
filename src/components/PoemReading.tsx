'use client';

import { useEffect, useRef, useState } from 'react';
import type { Poem } from '@/data/types';
import { useVoice, type Speaker } from './VoiceProvider';
import { SpeakerToggle } from './SpeakerToggle';

type Half = 'kami' | 'shimo';
type PlayState = 'idle' | 'playing-kami' | 'playing-shimo' | 'playing-both';

export function PoemReading({ poem }: { poem: Poem }) {
  const { speaker } = useVoice();

  return (
    <section className="my-8 rounded-lg border border-koshoku/30 bg-washi p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-xl font-bold text-sumi">読み</h2>
        <SpeakerToggle />
      </div>

      {/* 読みテキスト */}
      <div className="space-y-1">
        <p className="font-klee text-base text-sumi md:text-lg" lang="ja">
          {poem.kamiKana}
        </p>
        <p className="font-klee text-base text-sumi md:text-lg" lang="ja">
          {poem.shimoKana}
        </p>
      </div>

      {/* 話者を切り替えたら作り直し、再生中の音声と表示を一緒に止める */}
      <RecitationControls key={speaker} poem={poem} speaker={speaker} />
    </section>
  );
}

function RecitationControls({ poem, speaker }: { poem: Poem; speaker: Speaker }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<PlayState>('idle');

  // 離脱・話者切替で再生停止
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  function play(half: Half, mode: PlayState, onEnd?: () => void) {
    audioRef.current?.pause();
    const src = `/audio/poems/${poem.slug}-${speaker}-${half}.mp3`;
    const audio = new Audio(src);
    audioRef.current = audio;
    setState(mode);

    // 止めた古い音声の終了・失敗が、いま再生中の表示を書き換えないようにする
    const finish = (next?: () => void) => {
      if (audioRef.current !== audio) return;
      audioRef.current = null;
      if (next) next();
      else setState('idle');
    };
    audio.addEventListener('ended', () => finish(onEnd));
    audio.addEventListener('error', () => {
      console.warn('audio playback error', src);
      finish();
    });
    void audio.play().catch(() => finish());
  }

  function stop() {
    audioRef.current?.pause();
    audioRef.current = null;
    setState('idle');
  }

  function toggle(mode: Exclude<PlayState, 'idle'>) {
    if (state === mode) {
      stop();
    } else if (mode === 'playing-both') {
      play('kami', mode, () => play('shimo', mode));
    } else {
      play(mode === 'playing-kami' ? 'kami' : 'shimo', mode);
    }
  }

  const icon = (mode: PlayState) => <span aria-hidden="true">{state === mode ? '◼' : '▶'}</span>;
  const action = (mode: PlayState) => (state === mode ? '停止' : '再生');

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => toggle('playing-kami')}
        className="inline-flex items-center gap-1 rounded-full border border-shu px-4 py-1.5 font-sans text-xs text-shu transition hover:bg-shu hover:text-washi"
        aria-label={`上の句「${poem.kamiKana}」を${action('playing-kami')}`}
      >
        {icon('playing-kami')}
        <span>上の句</span>
      </button>
      <button
        type="button"
        onClick={() => toggle('playing-shimo')}
        className="inline-flex items-center gap-1 rounded-full border border-shu px-4 py-1.5 font-sans text-xs text-shu transition hover:bg-shu hover:text-washi"
        aria-label={`下の句「${poem.shimoKana}」を${action('playing-shimo')}`}
      >
        {icon('playing-shimo')}
        <span>下の句</span>
      </button>
      <button
        type="button"
        onClick={() => toggle('playing-both')}
        className="inline-flex items-center gap-1 rounded-full bg-shu px-4 py-1.5 font-sans text-xs text-washi transition hover:opacity-90"
        aria-label={`両方を続けて再生${state === 'playing-both' ? '中、押すと停止' : ''}`}
      >
        {icon('playing-both')}
        <span>両方を続けて再生{state === 'playing-both' ? '中' : ''}</span>
      </button>
    </div>
  );
}
