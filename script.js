
let recordBtn = document.getElementById("recordBtn");
let recordStatus = document.getElementById("recordStatus");
let playback = document.getElementById("playback");

let recorder;
let chunks = [];
let recording = false;

recordBtn.addEventListener("click", async function () {

    if (!recording) {
        try {
            let stream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            recorder = new MediaRecorder(stream);
            chunks = [];

            recorder.ondataavailable = function (event) {
                chunks.push(event.data);
            };

            recorder.onstop = function () {
                let sound = new Blob(chunks, {
                    type: "audio/webm"
                });

                let url = URL.createObjectURL(sound);

                playback.src = url;
                playback.hidden = false;

                stream.getTracks().forEach(function (track) {
                    track.stop();
                });
            };

            recorder.start();
            recording = true;

            recordBtn.textContent = "Stop recording";
            recordStatus.textContent = "Recording... Speak clearly.";

        } catch (error) {
            recordStatus.textContent =
                "Microphone access was not available. Check your browser permissions.";
        }

    } else {
        recorder.stop();
        recording = false;

        recordBtn.textContent = "Start recording";
        recordStatus.textContent = "Recording complete. Listen below.";
    }

});
