import type { Stage } from "../shell";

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

async function localVoices() {
  // Chrome loads the voices only after they were asked for the first time.
  if (speechSynthesis.getVoices().length === 0) {
    await new Promise<void>((resolve) => {
      speechSynthesis.addEventListener("voiceschanged", () => resolve(), {
        once: true,
      });
      setTimeout(resolve, 1000);
    });
  }
  return speechSynthesis.getVoices().filter(({ localService }) => localService);
}
