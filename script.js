
const micButton = document.getElementById("mic-button");
const micStatus = document.getElementById("mic-status");
const waveLine = document.getElementById("wave-line");

let audioContext;
let analyser;
let microphone;
let micStream;
let animationFrame;
let micActive = false;

// Live microphone waveform
micButton.addEventListener("click", async () => {
    if (micActive) {
        stopMicrophone();
        return;
    }

    try {
        micStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 1024;

        microphone = audioContext.createMediaStreamSource(micStream);
        microphone.connect(analyser);

        micActive = true;
        micButton.textContent = "Stop microphone";
        micStatus.textContent = "Listening... Speak into your microphone.";

        drawWave();
    } catch (error) {
        micStatus.textContent =
            "Microphone access was blocked or is unavailable.";
    }
});

function drawWave() {
    const data = new Uint8Array(analyser.fftSize);
    const width = 600;
    const height = 150;

    function update() {
        if (!micActive) return;

        analyser.getByteTimeDomainData(data);

        let path = "";

        for (let i = 0; i < data.length; i += 4) {
            const x = (i / data.length) * width;
            const y = (data[i] / 255) * height;
            path += `${i === 0 ? "M" : "L"} ${x} ${y} `;
        }

        waveLine.setAttribute("d", path);
        animationFrame = requestAnimationFrame(update);
    }

    update();
}

function stopMicrophone() {
    micActive = false;
    cancelAnimationFrame(animationFrame);

    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
    }

    if (audioContext) {
        audioContext.close();
    }

    waveLine.setAttribute("d", "M0 75 L600 75");
    micButton.textContent = "Start microphone";
    micStatus.textContent = "Microphone is off.";
}

// Voice recording experiment
const recordButton = document.getElementById("record-button");
const stopButton = document.getElementById("stop-button");
const recordStatus = document.getElementById("record-status");
const playback = document.getElementById("playback");
const analysis = document.getElementById("analysis");

let recorder;
let recordingStream;
let audioChunks = [];
let recordingUrl;

recordButton.addEventListener("click", async () => {
    try {
        recordingStream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioChunks = [];

        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
            ? "audio/webm;codecs=opus"
            : "";

        recorder = mimeType
            ? new MediaRecorder(recordingStream, { mimeType })
            : new MediaRecorder(recordingStream);

        recorder.addEventListener("dataavailable", event => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        });

        recorder.addEventListener("stop", () => {
            const audioBlob = new Blob(audioChunks, {
                type: recorder.mimeType || "audio/webm"
            });

            if (recordingUrl) {
                URL.revokeObjectURL(recordingUrl);
            }

            recordingUrl = URL.createObjectURL(audioBlob);
            playback.src = recordingUrl;
            playback.hidden = false;
            analysis.hidden = false;

            recordStatus.textContent =
                "Recording saved. Listen to it and compare.";

            recordingStream.getTracks().forEach(track => track.stop());
        });

        recorder.start();

        recordButton.disabled = true;
        stopButton.disabled = false;
        recordStatus.textContent = 'Recording... Say "6, 7" clearly.';
    } catch (error) {
        recordStatus.textContent =
            "Could not access the microphone. Check your browser permissions.";
    }
});

stopButton.addEventListener("click", () => {
    if (recorder && recorder.state === "recording") {
        recorder.stop();
    }

    recordButton.disabled = false;
    stopButton.disabled = true;
});

// Simple listening analysis
const choices = document.querySelectorAll(".choice");
const analysisResult = document.getElementById("analysis-result");

choices.forEach(choice => {
    choice.addEventListener("click", () => {
        choices.forEach(button => button.classList.remove("selected"));
        choice.classList.add("selected");

        const answer = choice.dataset.answer;

        if (answer === "higher") {
            analysisResult.textContent =
                "That's a common experience. Without the same bone-conducted vibrations, a recording can sound thinner or higher to you.";
        } else if (answer === "similar") {
            analysisResult.textContent =
                "Interesting! The difference varies between people and recordings. Your microphone and speakers also affect what you hear.";
        } else {
            analysisResult.textContent =
                "Interesting observation. Playback equipment and recording conditions can change how your voice sounds.";
        }
    });
});
