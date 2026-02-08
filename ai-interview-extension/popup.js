const startBtn = document.getElementById("start-record");
const stopBtn = document.getElementById("stop-record");
const statusText = document.getElementById("status");
const questionBox = document.getElementById("question-box");
const answerBox = document.getElementById("answer-box");
const autoSpeak = document.getElementById("autoSpeak");

let recognition;
let currentTranscript = "";

const BACKEND_URL = "http://127.0.0.1:8000"; // Change if deployed

if ("webkitSpeechRecognition" in window) {
  recognition = new webkitSpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onstart = () => {
    statusText.textContent = "Listening...";
    startBtn.disabled = true;
    stopBtn.disabled = false;
  };

  recognition.onresult = async (event) => {
    currentTranscript = event.results[0][0].transcript;
    questionBox.textContent = "🗣️ Question: " + currentTranscript;
    statusText.textContent = "Generating answer...";

    try {
      const resp = await fetch(`${BACKEND_URL}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: currentTranscript })
      });

      const data = await resp.json();
      answerBox.textContent = "💡 Answer: " + data.answer;
      statusText.textContent = "Ready!";

      if (autoSpeak.checked) {
        const speech = new SpeechSynthesisUtterance(data.answer);
        speechSynthesis.speak(speech);
      }
    } catch (err) {
      console.error(err);
      answerBox.textContent = "⚠️ Could not get AI response.";
      statusText.textContent = "Error!";
    }
  };

  recognition.onerror = (event) => {
    statusText.textContent = "Error: " + event.error;
  };

  recognition.onend = () => {
    startBtn.disabled = false;
    stopBtn.disabled = true;
  };
} else {
  statusText.textContent = "Speech Recognition not supported in this browser.";
}

startBtn.onclick = () => recognition.start();
stopBtn.onclick = () => recognition.stop();
