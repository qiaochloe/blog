export type Language = "mandarin" | "cantonese";

// Says a word aloud with a Chinese voice on this device.
export class Speech {
  static readonly key = "read-muted";

  // Language tags of the voices, and the best voice on Apple devices.
  private static readonly voices = {
    mandarin: { tag: /^zh[-_](CN|Hans)/i, best: /ting-?ting|婷婷/i },
    cantonese: { tag: /^(yue|zh[-_](HK|Hant[-_]HK))/i, best: /sin-?ji|善怡/i },
  };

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

  static has(language: Language): boolean {
    return Speech.voice(language) !== null;
  }

  // Voices that run on the device come before ones that send the text away.
  private static voice(language: Language): SpeechSynthesisVoice | null {
    const { tag, best } = Speech.voices[language];
    const score = (v: SpeechSynthesisVoice) =>
      (v.localService ? 2 : 0) + (best.test(v.name) ? 1 : 0);
    const voices = window.speechSynthesis
      .getVoices()
      .filter((v) => tag.test(v.lang))
      .sort((a, b) => score(b) - score(a));
    return voices[0] ?? null;
  }

  private static current: {
    text: string;
    language: Language;
    at: number;
  } | null = null;
  private static timer: ReturnType<typeof setTimeout>;

  // Chrome drops a word said right after another is stopped. So a word that
  // has just begun is left to finish, and a different word waits a moment.
  static say(text: string, language: Language = "mandarin") {
    const voices = window.speechSynthesis;
    if (!voices) return;
    const { current } = Speech;
    const same = current?.text === text && current.language === language;
    if (same && Date.now() - current.at < 2000) return;

    const mine = { text, language, at: Date.now() };
    Speech.current = mine;
    const done = () => {
      if (Speech.current === mine) Speech.current = null;
    };
    const words = new SpeechSynthesisUtterance(text);
    words.lang = language === "cantonese" ? "zh-HK" : "zh-CN";
    words.voice = Speech.voice(language);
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
