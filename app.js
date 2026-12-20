
const textInput = document.getElementById("text");
const languageSelect = document.getElementById("language");
const voiceSelect = document.getElementById("voice");
const generateButton = document.getElementById("generate");
const statusText = document.getElementById("status");
const countText = document.getElementById("count");

textInput.addEventListener("input", () => {
  countText.textContent = textInput.value.length;
});

function getVoices() {
  return new Promise((resolve) => {
    const voices = speechSynthesis.getVoices();

    if (voices.length) {
      resolve(voices);
      return;
    }

    speechSynthesis.onvoiceschanged = () => {
      resolve(speechSynthesis.getVoices());
    };

    setTimeout(() => resolve(speechSynthesis.getVoices()), 1500);
  });
}

generateButton.addEventListener("click", async () => {
  const text = textInput.value.trim();

  if (!text) {
    statusText.textContent = "Please enter some text first.";
    return;
  }

  if (!("speechSynthesis" in window)) {
    statusText.textContent = "Speech synthesis is not supported on this device.";
    return;
  }

  speechSynthesis.cancel();

  statusText.textContent = "Preparing your voice...";

  const voices = await getVoices();
  const language = languageSelect.value;
  const voiceType = voiceSelect.value;

  const matchingVoices = voices.filter(voice =>
    voice.lang.toLowerCase().startsWith(language.slice(0, 2).toLowerCase())
  );

  if (!matchingVoices.length) {
    statusText.textContent =
      "This language is not available on your device yet. Try another language.";
    return;
  }

  let selectedVoice = matchingVoices[0];

  if (voiceType === "female") {
    selectedVoice =
      matchingVoices.find(v => /female|woman/i.test(v.name)) ||
      matchingVoices[0];
  } else if (voiceType === "male") {
    selectedVoice =
      matchingVoices.find(v => /male|man/i.test(v.name)) ||
      matchingVoices[0];
  } else if (voiceType === "narrator") {
    selectedVoice = matchingVoices[0];
  } else if (voiceType === "energetic") {
    selectedVoice = matchingVoices[matchingVoices.length - 1];
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.voice = selectedVoice;
  utterance.rate = voiceType === "energetic" ? 1.12 : 0.95;
  utterance.pitch = voiceType === "female" ? 1.15 : 0.9;

  utterance.onstart = () => {
    statusText.textContent = "Your voice is playing...";
  };

  utterance.onend = () => {
    statusText.textContent = "Finished! Your text has been spoken.";
  };

  utterance.onerror = () => {
    statusText.textContent = "Voice playback failed. Please try again.";
  };

  speechSynthesis.speak(utterance);
});

document.getElementById("reward").addEventListener("click", () => {
  statusText.textContent =
    "Rewarded ads will be available after AdMob integration.";
});
