// finish implementing next and previous buttons commit changes once we do that and host files on a github repo for the dist i could do it on github pages or just with raw.github.com up to me



import { skinTemplate } from "./videojs-skin/casual.js";

const player = document.querySelector("#player");
player.innerHTML = skinTemplate;

const video = player.querySelector("#video");

const nextButton = document.querySelector("#media-next-button");
const previousButton = document.querySelector("#media-previous-button");
const playlist = document.querySelector("#playlist");
const directoryButton = document.querySelector("#choose-dir");

const supportedVideoFormats = ["mp4", "webm", "mov", "avi"];
const supportedSubFormats = ["vtt"]; //Unimplemented currently, going to be used for embedded


let subURL = null;
let videoURL = null;

function previousVideo() {
    document.querySelector("[playing]").previousElementSibling.click()
}

function nextVideo() {
    document.querySelector("[playing]").nextElementSibling.click()
}

directoryButton.addEventListener("click", async () => {
    let rootDirectory = await window.showDirectoryPicker({id: "rootDirectory", mode: "read"});
    let id = 0;
    playlist.replaceChildren();

    for await (const entry of rootDirectory.values()) {
        if (entry.kind !== "file") continue;
        let videoExtension = entry.name.split(".").pop().toLowerCase();
        let videoName = entry.name.slice(0, entry.name.lastIndexOf("."));
        if (supportedVideoFormats.includes(videoExtension)) {

            let playlistEntry = document.createElement("div");
            playlistEntry.className = "playlist-item";
            playlistEntry.id = id;
            playlistEntry.videoHandle = entry;
            playlistEntry.playing = false;
            try {
                playlistEntry.subHandle = await rootDirectory.getFileHandle(videoName + ".vtt", {create: false});
                playlistEntry.textContent = "☑ - " + entry.name;
            } catch {
                playlistEntry.textContent = "☐ - " + entry.name;
            }
            
            id++;

            playlist.appendChild(playlistEntry);
        }
    }
        
    let playlistItems = Array.from(playlist.querySelectorAll("div.playlist-item"));

    playlistItems.sort((a, b) =>
        a.videoHandle.name.localeCompare(b.videoHandle.name, undefined, {
            numeric: true,
            sensitivity: "base",
        })
    );

    playlist.append(...playlistItems);

    document.querySelectorAll("div.playlist-item").forEach(div => {

        div.addEventListener("click", async () => {
            document.querySelectorAll('[playing]').forEach(div2 => { div2.toggleAttribute("playing"); })
            div.toggleAttribute("playing");
            if (subURL) { URL.revokeObjectURL(subURL); }
            if (videoURL) { URL.revokeObjectURL(videoURL); }
            
            let videoFile = await div.videoHandle.getFile();
            videoURL = URL.createObjectURL(videoFile);
            video.src = videoURL;
            
            video.querySelectorAll("track").forEach(t => t.remove())
            
            try {

                let subFile = await div.subHandle.getFile();
                subURL = URL.createObjectURL(subFile);
                
                let subObj = document.createElement("track");
                subObj.src = subURL;
                subObj.label = "Track 1";
                subObj.kind = "subtitles"
                subObj.default = true;

                video.appendChild(subObj)
            } catch {}

            
            video.play();
        })
    })

});



previousButton.addEventListener("click", async () => {
    previousVideo();
});

nextButton.addEventListener("click", async () => {
    nextVideo();
});

video.addEventListener("ended", () => {
    nextVideo();
});

