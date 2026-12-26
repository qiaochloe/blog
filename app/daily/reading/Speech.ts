// Says a word aloud with a Chinese voice on this device.
export class Speech {
  static readonly key = "read-muted";

  static muted(): boolean {
    try {
      return localStorage.getItem(Speech.key) === "1";
    } catch {
      return false;
    }
  }

  static mute(muted: boolean) {
    if (muted) {
      clearTimeout(Speech.timer);
      Speech.current = null;
      window.speechSynthesis?.cancel();
    }
    try {
      if (muted) localStorage.setItem(Speech.key, "1");
      else localStorage.removeItem(Speech.key);
    } catch {}
  }

  // Mainland voices, with Tingting first on Apple devices. Voices that run on
  // the device come before ones that send the text away.
  private static voice(): SpeechSynthesisVoice | null {
    const score = (v: SpeechSynthesisVoice) =>
      (v.localService ? 2 : 0) + (/ting-?ting|婷婷/i.test(v.name) ? 1 : 0);
    const voices = window.speechSynthesis
      .getVoices()
      .filter((v) => /^zh[-_](CN|Hans)/i.test(v.lang))
      .sort((a, b) => score(b) - score(a));
    return voices[0] ?? null;
  }

  private static current: { text: string; at: number } | null = null;
  private static timer: ReturnType<typeof setTimeout>;

  // Chrome drops a word said right after another is stopped. So a word that
  // has just begun is left to finish, and a different word waits a moment.
  static say(text: string) {
    const voices = window.speechSynthesis;
    if (!voices) return;
    const { current } = Speech;
    if (current?.text === text && Date.now() - current.at < 2000) return;

    const mine = { text, at: Date.now() };
    Speech.current = mine;
    const done = () => {
      if (Speech.current === mine) Speech.current = null;
    };
    const words = new SpeechSynthesisUtterance(text);
    words.lang = "zh-CN";
    words.voice = Speech.voice();
    words.rate = 0.8;
    words.onend = done;
    words.onerror = done;

    clearTimeout(Speech.timer);
    if (current || voices.speaking || voices.pending) {
      voices.cancel();
      Speech.timer = setTimeout(() => voices.speak(words), 250);
    } else {
      voices.speak(words);
    }
  }
}
