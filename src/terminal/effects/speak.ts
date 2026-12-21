import type { Stage } from "../shell";

const PATIENCE = 5000; // Milliseconds until the device seems to have no voice.

// Reads a text aloud. Only with voices of the device itself, because others,
// like those from Google in Chrome, send the text to a server.
export async function speak(text: string, { print }: Stage) {
  const voices = "speechSynthesis" in window ? await localVoices() : [];
  const voice =
    voices.find(({ lang }) => lang.startsWith("en")) ?? voices.at(0);
  if (!voice) return print("say: this device has no voice");

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  speechSynthesis.cancel(); // Interrupts what is still being said.
  speechSynthesis.speak(utterance);
}

// Chrome loads the voices only after they were asked for the first time. That
// can take a while, and those from Google may be there before the local ones.
function localVoices() {
  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    const read = () =>
      speechSynthesis.getVoices().filter(({ localService }) => localService);
    const finish = () => {
      clearTimeout(timer);
      speechSynthesis.removeEventListener("voiceschanged", check);
      resolve(read());
    };
    const check = () => {
      if (read().length > 0) finish();
    };
    const timer = setTimeout(finish, PATIENCE);
    speechSynthesis.addEventListener("voiceschanged", check);
    check();
  });
}
