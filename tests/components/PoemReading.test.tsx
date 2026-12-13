import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PoemReading } from '@/components/PoemReading';
import { VoiceProvider } from '@/components/VoiceProvider';
import { POEMS } from '@/data/poems';

class FakeAudio extends EventTarget {
  static created: FakeAudio[] = [];
  pause = vi.fn();
  rejectPlay: (reason: Error) => void = () => {};
  constructor(public src: string) {
    super();
    FakeAudio.created.push(this);
  }
  play() {
    return new Promise<void>((_resolve, reject) => {
      this.rejectPlay = reject;
    });
  }
}

const button = (name: RegExp) => screen.getByRole('button', { name });

describe('PoemReading', () => {
  beforeEach(() => {
    localStorage.clear();
    FakeAudio.created = [];
    vi.stubGlobal('Audio', FakeAudio);
    render(
      <VoiceProvider>
        <PoemReading poem={POEMS[16]} />
      </VoiceProvider>,
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it('stops both the audio and the playing state when the speaker changes', () => {
    fireEvent.click(button(/上の句「.*を再生/));
    expect(button(/上の句「.*を停止/)).toBeTruthy();

    const male = button(/男声/);
    male.focus();
    fireEvent.click(male);

    expect(FakeAudio.created[0].pause).toHaveBeenCalled();
    expect(button(/上の句「.*を再生/)).toBeTruthy();
    expect(document.activeElement).toBe(male);

    fireEvent.click(button(/上の句「.*を再生/));
    expect(FakeAudio.created[1].src).toContain('-male-kami.mp3');
  });

  it('ignores the aborted play() of audio that was replaced', async () => {
    fireEvent.click(button(/上の句「.*を再生/));
    fireEvent.click(button(/下の句「.*を再生/));
    await act(async () => FakeAudio.created[0].rejectPlay(new Error('AbortError')));
    expect(button(/下の句「.*を停止/)).toBeTruthy();

    await act(async () => FakeAudio.created[1].rejectPlay(new Error('NotSupportedError')));
    expect(button(/下の句「.*を再生/)).toBeTruthy();
  });

  it('ignores a late error from audio that was replaced, but reports the current one', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    fireEvent.click(button(/上の句「.*を再生/));
    fireEvent.click(button(/下の句「.*を再生/));
    act(() => void FakeAudio.created[0].dispatchEvent(new Event('error')));
    expect(button(/下の句「.*を停止/)).toBeTruthy();

    act(() => void FakeAudio.created[1].dispatchEvent(new Event('error')));
    expect(button(/下の句「.*を再生/)).toBeTruthy();
    warn.mockRestore();
  });

  it('pauses the audio when the playing button is pressed again', () => {
    fireEvent.click(button(/上の句「.*を再生/));
    fireEvent.click(button(/上の句「.*を停止/));
    expect(FakeAudio.created[0].pause).toHaveBeenCalled();
    expect(button(/上の句「.*を再生/)).toBeTruthy();
  });

  it('plays the lower half after the upper half and then returns to idle', () => {
    fireEvent.click(button(/続けて再生/));
    act(() => void FakeAudio.created[0].dispatchEvent(new Event('ended')));
    expect(FakeAudio.created[1].src).toContain('-shimo.mp3');
    expect(button(/続けて再生中、押すと停止/)).toBeTruthy();
    act(() => void FakeAudio.created[1].dispatchEvent(new Event('ended')));
    expect(button(/続けて再生$/)).toBeTruthy();
  });
});
