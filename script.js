const startDate = new Date(2019, 1, 9);
const gallery = document.getElementById("gallery-grid");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
let activeImageIndex = 0;
const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 })
  : null;

function watchReveal(element) {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("is-visible");
}

const placeholderColors = [
  ["#171521", "#8d4859", "#e7a675"],
  ["#161e2d", "#8d526d", "#e8c08f"],
  ["#17151f", "#604257", "#d88b91"],
  ["#1a2730", "#527687", "#e6b894"],
  ["#201823", "#9d5362", "#f0c898"],
  ["#191520", "#65516a", "#e2a8a0"]
];
const placeholderNames = ["The beginning", "A day to remember", "Somewhere together", "By the sea", "Our little moments", "A favorite memory"];
const galleryImages = [];

function sceneImage(index) {
  const [night, middle, light] = placeholderColors[index % placeholderColors.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${night}"/><stop offset=".65" stop-color="${middle}"/><stop offset="1" stop-color="${light}"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffe2b7" stop-opacity=".85"/><stop offset="1" stop-color="#f8b687" stop-opacity="0"/></radialGradient></defs><rect width="720" height="480" fill="url(#sky)"/><circle cx="${430 + (index * 23) % 180}" cy="${140 + (index * 13) % 80}" r="120" fill="url(#glow)"/><circle cx="${430 + (index * 23) % 180}" cy="${140 + (index * 13) % 80}" r="27" fill="#ffe2b7" opacity=".8"/><path d="M0 335 Q150 245 310 336T720 290V480H0Z" fill="#251722" opacity=".78"/><path d="M0 394 Q180 330 360 391T720 350V480H0Z" fill="#120d13" opacity=".92"/><g fill="#f9d6ad" opacity=".7"><circle cx="92" cy="82" r="2"/><circle cx="200" cy="126" r="1.5"/><circle cx="570" cy="73" r="2"/><circle cx="644" cy="185" r="1.5"/><circle cx="330" cy="58" r="1.5"/><circle cx="125" cy="204" r="1"/></g><path d="M0 440 Q160 412 312 439T720 416" fill="none" stroke="#f1c99b" stroke-opacity=".3" stroke-width="2"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function addGalleryItem(src, label, isUpload) {
  const index = galleryImages.length;
  const image = { src, label, isUpload };
  galleryImages.push(image);
  const card = document.createElement("figure");
  card.className = "gallery-card reveal";
  const img = document.createElement("img");
  img.src = src;
  img.alt = isUpload ? label : `${label} — an illustrated placeholder ready for your photo`;
  img.loading = "lazy";
  const caption = document.createElement("span");
  caption.className = "gallery-caption";
  caption.textContent = label;
  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "gallery-open";
  openButton.setAttribute("aria-label", `View ${label}`);
  openButton.append(img, caption);
  openButton.addEventListener("click", () => openLightbox(index));
  const replaceButton = document.createElement("button");
  replaceButton.type = "button";
  replaceButton.className = "gallery-replace";
  replaceButton.textContent = "REPLACE";
  replaceButton.setAttribute("aria-label", `Replace ${label} photo`);
  const replaceInput = document.createElement("input");
  replaceInput.type = "file";
  replaceInput.accept = "image/*";
  replaceInput.hidden = true;
  replaceButton.addEventListener("click", () => replaceInput.click());
  replaceInput.addEventListener("change", event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const status = document.getElementById("photo-status");
    if (!file.type.startsWith("image/")) {
      status.textContent = "Choose an image file to replace this photo.";
      replaceInput.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const newLabel = file.name.replace(/\.[^.]+$/, "") || "Our memory";
      galleryImages[index].src = reader.result;
      galleryImages[index].label = newLabel;
      img.src = reader.result;
      img.alt = newLabel;
      caption.textContent = newLabel;
      openButton.setAttribute("aria-label", `View ${newLabel}`);
      replaceButton.setAttribute("aria-label", `Replace ${newLabel} photo`);
      status.textContent = `Replaced photo: ${newLabel}.`;
    };
    reader.onerror = () => { status.textContent = `Couldn't read ${file.name}. Please try another image.`; };
    reader.readAsDataURL(file);
    replaceInput.value = "";
  });
  card.append(openButton, replaceButton, replaceInput);
  gallery.append(card);
  watchReveal(card);
}

placeholderNames.forEach((name, index) => addGalleryItem(sceneImage(index), name, false));

function openLightbox(index) {
  activeImageIndex = (index + galleryImages.length) % galleryImages.length;
  const image = galleryImages[activeImageIndex];
  lightboxImage.src = image.src;
  lightboxImage.alt = image.label;
  lightboxCaption.textContent = image.label;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector(".lightbox-close").focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
document.querySelector(".lightbox-prev").addEventListener("click", () => openLightbox(activeImageIndex - 1));
document.querySelector(".lightbox-next").addEventListener("click", () => openLightbox(activeImageIndex + 1));
lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", event => {
  if (!lightbox.hidden && event.key === "Escape") closeLightbox();
  if (!lightbox.hidden && event.key === "ArrowLeft") openLightbox(activeImageIndex - 1);
  if (!lightbox.hidden && event.key === "ArrowRight") openLightbox(activeImageIndex + 1);
});

document.getElementById("photo-upload").addEventListener("change", event => {
  const files = Array.from(event.target.files || []);
  const status = document.getElementById("photo-status");
  const valid = files.filter(file => file.type.startsWith("image/"));
  if (!valid.length) {
    status.textContent = "Choose one or more image files to add to your gallery.";
    event.target.value = "";
    return;
  }
  valid.forEach((file, index) => {
    const reader = new FileReader();
    reader.onload = () => addGalleryItem(reader.result, file.name.replace(/\.[^.]+$/, "") || `Our memory ${index + 1}`, true);
    reader.onerror = () => { status.textContent = `Couldn't read ${file.name}. Please try another image.`; };
    reader.readAsDataURL(file);
  });
  status.textContent = `${valid.length} ${valid.length === 1 ? "photo" : "photos"} added to this visit.`;
  event.target.value = "";
});

document.querySelectorAll(".reason-card").forEach(card => {
  card.addEventListener("click", () => {
    const expanded = card.getAttribute("aria-expanded") === "true";
    card.setAttribute("aria-expanded", String(!expanded));
    card.querySelector(".reason-hint").textContent = expanded ? "TAP TO REVEAL" : "A LITTLE REMINDER ♥";
  });
});

const envelope = document.getElementById("envelope");
envelope.addEventListener("click", () => {
  const open = envelope.getAttribute("aria-expanded") === "true";
  envelope.setAttribute("aria-expanded", String(!open));
  envelope.setAttribute("aria-label", open ? "Open your love letter" : "Close your love letter");
  document.getElementById("envelope-hint").textContent = open ? "TAP THE ENVELOPE TO OPEN YOUR LETTER" : "A LITTLE NOTE, JUST FOR YOU ♥";
});

function addCalendarMonths(date, amount) {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + amount);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

function updateCounter() {
  const now = new Date();
  let years = now.getFullYear() - startDate.getFullYear();
  let cursor = new Date(startDate);
  cursor.setFullYear(startDate.getFullYear() + years);
  if (cursor > now) { years--; cursor.setFullYear(startDate.getFullYear() + years); }
  let months = (now.getFullYear() - cursor.getFullYear()) * 12 + now.getMonth() - cursor.getMonth();
  let monthCursor = addCalendarMonths(cursor, months);
  if (monthCursor > now) { months--; monthCursor = addCalendarMonths(cursor, months); }
  const remainingMs = now - monthCursor;
  const days = Math.floor(remainingMs / 86400000);
  const hours = Math.floor((remainingMs % 86400000) / 3600000);
  const minutes = Math.floor((remainingMs % 3600000) / 60000);
  const seconds = Math.floor((remainingMs % 60000) / 1000);
  document.getElementById("years").textContent = years;
  document.getElementById("months").textContent = months;
  document.getElementById("days").textContent = days;
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
  document.getElementById("preview-days").textContent = Math.floor((now - startDate) / 86400000).toLocaleString();
}
updateCounter();
window.setInterval(updateCounter, 1000);

const audio = document.getElementById("audio-player");
const playButton = document.getElementById("play-button");
const musicPlayer = document.querySelector(".music-player");
const youtubePlayerWrap = document.getElementById("youtube-player-wrap");
document.getElementById("audio-upload").addEventListener("change", event => {
  const file = event.target.files && event.target.files[0];
  const status = document.getElementById("audio-status");
  if (!file) return;
  if (!file.type.startsWith("audio/")) {
    status.textContent = "Please choose an audio file.";
    event.target.value = "";
    return;
  }
  audio.pause();
  youtubePlayerWrap.replaceChildren();
  youtubePlayerWrap.hidden = true;
  musicPlayer.classList.remove("has-youtube");
  if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
  audio.src = URL.createObjectURL(file);
  document.getElementById("track-name").textContent = file.name.replace(/\.[^.]+$/, "");
  document.getElementById("player-message").textContent = "Your song is ready. Press play when you're ready.";
  playButton.disabled = false;
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play song");
  musicPlayer.classList.remove("is-playing");
  status.textContent = "Song added. Music will only play when you press play.";
  event.target.value = "";
});

playButton.addEventListener("click", async () => {
  if (!audio.src) return;
  if (audio.paused) {
    try {
      await audio.play();
      playButton.textContent = "Ⅱ";
      playButton.setAttribute("aria-label", "Pause song");
      musicPlayer.classList.add("is-playing");
      document.getElementById("audio-status").textContent = "";
    } catch (error) {
      document.getElementById("audio-status").textContent = "Couldn't play this file. Please choose another audio file.";
    }
  } else {
    audio.pause();
  }
});
audio.addEventListener("pause", () => {
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play song");
  musicPlayer.classList.remove("is-playing");
});
audio.addEventListener("ended", () => { musicPlayer.classList.remove("is-playing"); });
document.getElementById("volume").addEventListener("input", event => { audio.volume = Number(event.target.value); });
audio.volume = 0.8;

function getYoutubeVideoId(url) {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let videoId = null;
  if (host === "youtu.be") {
    videoId = url.pathname.split("/").filter(Boolean)[0];
  } else if (["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host)) {
    videoId = url.searchParams.get("v");
    if (!videoId) {
      const pathMatch = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/);
      if (pathMatch) videoId = pathMatch[1];
    }
  }
  return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : null;
}

function isYoutubeHost(hostname) {
  return ["youtu.be", "www.youtu.be", "youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(hostname.toLowerCase());
}

function loadYoutubeTrack(videoId, trackName) {
  audio.pause();
  musicPlayer.classList.remove("is-playing");
  youtubePlayerWrap.replaceChildren();
  youtubePlayerWrap.hidden = true;
  document.getElementById("track-name").textContent = trackName || "YouTube song";
  if (location.protocol === "file:") {
    musicPlayer.classList.remove("has-youtube");
    playButton.disabled = !audio.src;
    document.getElementById("player-message").textContent = "YouTube blocks embedded playback when this page is opened as a local file.";
    document.getElementById("audio-status").textContent = "For inline playback, run python -m http.server 8000 in this project folder, then open http://localhost:8000. The link below still opens YouTube.";
    return;
  }
  document.body.append(youtubePlayerWrap);
  youtubePlayerWrap.classList.add("youtube-player-wrap--persistent");
  musicPlayer.classList.add("has-youtube");
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?playsinline=1&rel=0&loop=1&playlist=${encodeURIComponent(videoId)}`;
  iframe.title = "YouTube music player";
  iframe.loading = "lazy";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;
  youtubePlayerWrap.append(iframe);
  youtubePlayerWrap.hidden = false;
  document.getElementById("player-message").textContent = "Press play in the floating player. It stays available as you navigate.";
  playButton.disabled = true;
  document.getElementById("audio-status").textContent = "Song loaded. Use the YouTube player to start playback and adjust volume.";
}

function addVideoLink(url, youtubeId, label) {
  const item = document.createElement("span");
  item.className = "video-item";
  if (youtubeId) item.dataset.youtubeId = youtubeId;
  const link = document.createElement("a");
  link.href = url.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label || (youtubeId ? "YouTube" : url.hostname.replace(/^www\./, ""));
  item.append(link);
  if (youtubeId && location.protocol !== "file:") {
    const play = document.createElement("button");
    play.type = "button";
    play.setAttribute("aria-label", "Load YouTube song in the player");
    play.textContent = "LOAD PLAYER";
    play.addEventListener("click", () => loadYoutubeTrack(youtubeId, label));
    item.append(play);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.setAttribute("aria-label", "Remove video link");
  remove.textContent = "×";
  remove.addEventListener("click", () => item.remove());
  item.append(remove);
  document.getElementById("video-list").append(item);
}

const featuredYoutubeUrl = new URL("https://youtube.com/shorts/WHZYxpiAwPY?si=1pVFlgMOv4zwrOY7");
const featuredYoutubeId = getYoutubeVideoId(featuredYoutubeUrl);
if (featuredYoutubeId) addVideoLink(featuredYoutubeUrl, featuredYoutubeId, "Your YouTube song");

document.getElementById("video-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("video-url");
  const list = document.getElementById("video-list");
  const status = document.getElementById("audio-status");
  let url;
  try { url = new URL(input.value.trim()); } catch { url = null; }
  if (!url || !["http:", "https:"].includes(url.protocol)) {
    status.textContent = "Enter a valid http or https video link.";
    return;
  }
  const youtubeId = getYoutubeVideoId(url);
  const isYoutube = isYoutubeHost(url.hostname);
  if (isYoutube && !youtubeId) {
    status.textContent = "Paste a direct YouTube song or video link.";
    return;
  }
  const alreadyListed = youtubeId && Array.from(list.querySelectorAll(".video-item")).some(item => item.dataset.youtubeId === youtubeId);
  if (!alreadyListed) addVideoLink(url, youtubeId, isYoutube ? "YouTube" : null);
  if (youtubeId) {
    loadYoutubeTrack(youtubeId);
  }
  input.value = "";
  if (!youtubeId) status.textContent = "Video link added.";
});

document.getElementById("surprise-button").addEventListener("click", event => {
  const message = document.getElementById("surprise-message");
  const isHidden = message.hidden;
  message.hidden = !isHidden;
  event.currentTarget.innerHTML = isHidden ? "A LITTLE MORE LOVE <span>♥</span>" : "CLICK ME <span>♥</span>";
});

document.querySelectorAll(".reveal").forEach(watchReveal);

const storyGuide = document.querySelector(".story-guide");
const guideToggle = document.getElementById("guide-toggle");
const guidePanel = document.getElementById("guide-panel");

function setGuideOpen(isOpen) {
  const restoreFocus = !isOpen && guidePanel.contains(document.activeElement);
  guidePanel.hidden = !isOpen;
  guideToggle.setAttribute("aria-expanded", String(isOpen));
  guideToggle.setAttribute("aria-label", isOpen ? "Close story guide" : "Open story guide");
  storyGuide.classList.toggle("is-open", isOpen);
  if (isOpen) guidePanel.querySelector("a").focus();
  else if (restoreFocus) guideToggle.focus();
}

guideToggle.addEventListener("click", () => {
  setGuideOpen(guidePanel.hidden);
});
guidePanel.addEventListener("click", event => {
  if (event.target.closest("a")) setGuideOpen(false);
});
document.addEventListener("click", event => {
  if (!storyGuide.contains(event.target)) setGuideOpen(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !guidePanel.hidden) {
    setGuideOpen(false);
    guideToggle.focus();
  }
});

const storyPages = [
  { id: "birthday-gate", label: "SECRET ENTRANCE" },
  { id: "birthday-welcome", label: "MAGICAL WELCOME" },
  { id: "birthday-balloons", label: "MEMORY BALLOONS" },
  { id: "birthday-gallery", label: "OUR GALLERY" },
  { id: "birthday-letter", label: "PERSONAL LETTER" },
  { id: "birthday-music", label: "BIRTHDAY MUSIC" },
  { id: "birthday-timeline", label: "OUR TIMELINE" },
  { id: "birthday-constellation", label: "OUR CONSTELLATION" },
  { id: "birthday-gift", label: "MYSTERY GIFT" },
  { id: "birthday-celebration", label: "BIRTHDAY CELEBRATION" },
  { id: "birthday-hearts", label: "HEART COLLECTION" },
  { id: "birthday-video", label: "MEMORIES VIDEO" },
  { id: "birthday-cake", label: "BIRTHDAY CAKE" },
  { id: "birthday-final", label: "FINAL SURPRISE" },
  { id: "home", label: "HOME" },
  { id: "opening", label: "BEGINNING" },
  { id: "memories", label: "MEMORIES" },
  { id: "reasons", label: "REASONS" },
  { id: "letter", label: "LOVE LETTER" },
  { id: "journey", label: "OUR JOURNEY" },
  { id: "countdown", label: "TIME TOGETHER" },
  { id: "music", label: "SOUNDTRACK" },
  { id: "surprise", label: "SURPRISE" },
  { id: "gift", label: "GIFT ENDING" }
];
const pageIndexByHash = new Map(storyPages.map((page, index) => [`#${page.id}`, index]));
pageIndexByHash.set("#features", storyPages.findIndex(page => page.id === "home"));
let birthdayUnlocked = false;

function getPageElements(page) {
  if (page.id === "home") {
    return [
      document.querySelector(".masthead"),
      document.getElementById("home"),
      document.getElementById("features")
    ];
  }
  return [document.getElementById(page.id)];
}

function showPage(pageIndex, updateHistory) {
  const requestedIndex = ((pageIndex % storyPages.length) + storyPages.length) % storyPages.length;
  const index = !birthdayUnlocked ? 0 : requestedIndex === 0 ? 1 : requestedIndex;
  const page = storyPages[index];
  const allPages = document.querySelectorAll(".masthead, main > section, main > .feature-nav");
  allPages.forEach(element => element.classList.remove("page-active", "page-enter"));
  document.documentElement.classList.add("page-mode");
  document.body.classList.add("page-mode");
  document.body.dataset.page = page.id;
  const activeElements = getPageElements(page);
  activeElements.forEach(element => {
    if (!element) throw new Error(`Missing page content for "${page.id}".`);
    element.classList.add("page-active");
    void element.offsetWidth;
    element.classList.add("page-enter");
  });
  document.getElementById("page-indicator").textContent =
    `${String(index + 1).padStart(2, "0")} / ${String(storyPages.length).padStart(2, "0")} · ${page.label}`;
  document.getElementById("page-controls").classList.toggle("page-controls-hidden", page.id === "birthday-gate");
  document.getElementById("page-previous").disabled = index <= 1;
  document.getElementById("page-next").disabled = false;
  if (updateHistory && location.hash !== `#${page.id}`) {
    history.pushState({ pageId: page.id }, "", `#${page.id}`);
  }
  window.setTimeout(() => activeElements.forEach(element => element.classList.remove("page-enter")), 450);
}

document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const pageIndex = pageIndexByHash.get(link.getAttribute("href"));
  if (pageIndex === undefined) return;
  event.preventDefault();
  setGuideOpen(false);
  showPage(pageIndex, true);
});

document.getElementById("page-previous").addEventListener("click", () => {
  const currentPage = storyPages.findIndex(page => page.id === document.body.dataset.page);
  showPage(currentPage - 1, true);
});
document.getElementById("page-next").addEventListener("click", () => {
  const currentPage = storyPages.findIndex(page => page.id === document.body.dataset.page);
  showPage(currentPage + 1, true);
});

const birthdayCodeForm = document.getElementById("birthday-code-form");
const birthdayCodeInput = document.getElementById("birthday-code");
const birthdayCodeStatus = document.getElementById("birthday-code-status");
const BIRTHDAY_CODE = "123456";

birthdayCodeInput.addEventListener("input", () => {
  birthdayCodeInput.value = birthdayCodeInput.value.replace(/\D/g, "").slice(0, 6);
  birthdayCodeStatus.textContent = "";
});
birthdayCodeForm.addEventListener("submit", event => {
  event.preventDefault();
  if (birthdayCodeInput.value !== BIRTHDAY_CODE) {
    birthdayCodeStatus.textContent = "That isn't quite the secret. Try your special six digits again.";
    birthdayCodeInput.value = "";
    birthdayCodeInput.focus();
    return;
  }
  birthdayUnlocked = true;
  birthdayCodeStatus.textContent = "The little secret is yours. Come on in. ♡";
  showPage(1, true);
});

const birthdayModal = document.getElementById("birthday-modal");
const birthdayModalTitle = document.getElementById("birthday-modal-title");
const birthdayModalMessage = document.getElementById("birthday-modal-message");
const birthdayModalImage = document.getElementById("birthday-modal-image");
const birthdayModalArt = document.getElementById("birthday-modal-art");
let birthdayModalTrigger = null;

function openBirthdayModal(title, message, imageSrc, icon, trigger) {
  birthdayModalTitle.textContent = title;
  birthdayModalMessage.textContent = message;
  birthdayModalTrigger = trigger || document.activeElement;
  if (imageSrc) {
    birthdayModalImage.src = imageSrc;
    birthdayModalImage.alt = title;
    birthdayModalImage.hidden = false;
    birthdayModalArt.hidden = true;
  } else {
    birthdayModalImage.removeAttribute("src");
    birthdayModalImage.hidden = true;
    birthdayModalArt.textContent = icon || "♡";
    birthdayModalArt.hidden = false;
  }
  birthdayModal.hidden = false;
  document.getElementById("birthday-modal-close").focus();
}

function closeBirthdayModal() {
  birthdayModal.hidden = true;
  if (birthdayModalTrigger && birthdayModalTrigger.isConnected) birthdayModalTrigger.focus();
}

document.getElementById("birthday-modal-close").addEventListener("click", closeBirthdayModal);
birthdayModal.addEventListener("click", event => {
  if (event.target === birthdayModal) closeBirthdayModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !birthdayModal.hidden) closeBirthdayModal();
});

document.querySelectorAll(".memory-balloon, .bday-timeline-card, .constellation-star").forEach(trigger => {
  trigger.addEventListener("click", () => {
    if (trigger.classList.contains("memory-balloon")) {
      trigger.classList.add("is-popped");
      trigger.disabled = true;
    }
    openBirthdayModal(trigger.dataset.title, trigger.dataset.message, "", trigger.textContent.trim(), trigger);
  });
});

document.getElementById("birthday-gallery-grid").addEventListener("click", event => {
  const photo = event.target.closest(".bday-photo");
  if (!photo) return;
  const image = photo.querySelector("img");
  const art = photo.querySelector(".bday-photo-art");
  const caption = photo.dataset.caption || "A little memory";
  openBirthdayModal(caption, "A moment worth keeping close.", image && !image.hidden ? image.src : "", art ? art.textContent.trim() : "♡", photo);
});

const birthdayPhotoInput = document.getElementById("birthday-photo-upload");
birthdayPhotoInput.addEventListener("change", event => {
  const files = Array.from(event.target.files || []);
  const cards = Array.from(document.querySelectorAll(".bday-photo"));
  const status = document.getElementById("birthday-photo-status");
  if (!files.length) return;
  let added = 0;
  files.slice(0, cards.length).forEach((file, index) => {
    if (!file.type.startsWith("image/")) return;
    const card = cards[index];
    if (card.dataset.objectUrl) URL.revokeObjectURL(card.dataset.objectUrl);
    const imageUrl = URL.createObjectURL(file);
    card.dataset.objectUrl = imageUrl;
    let image = card.querySelector("img");
    if (!image) {
      image = document.createElement("img");
      card.insertBefore(image, card.querySelector(".bday-photo-caption"));
    }
    image.src = imageUrl;
    image.alt = card.dataset.caption || file.name;
    card.querySelector(".bday-photo-art").hidden = true;
    added += 1;
  });
  status.textContent = added ? `${added} photo${added === 1 ? "" : "s"} added for this visit.` : "Choose image files to add to your gallery.";
  event.target.value = "";
});

const birthdayLetterToggle = document.getElementById("birthday-letter-toggle");
birthdayLetterToggle.addEventListener("click", () => {
  const isOpen = birthdayLetterToggle.classList.toggle("is-open");
  birthdayLetterToggle.setAttribute("aria-expanded", String(isOpen));
});

const birthdayAudio = document.getElementById("birthday-audio");
const birthdayAudioInput = document.getElementById("birthday-audio-upload");
const birthdayAudioPlay = document.getElementById("birthday-audio-play");
const birthdayAudioProgress = document.getElementById("birthday-audio-progress");
const birthdayAudioStatus = document.getElementById("birthday-audio-status");
const birthdayMusicCard = document.querySelector(".bday-music-card");
let birthdayAudioUrl = null;

function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

birthdayAudioInput.addEventListener("change", event => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("audio/")) {
    birthdayAudioStatus.textContent = "Choose an audio file to use as your song.";
    event.target.value = "";
    return;
  }
  birthdayAudio.pause();
  if (birthdayAudioUrl) URL.revokeObjectURL(birthdayAudioUrl);
  birthdayAudioUrl = URL.createObjectURL(file);
  birthdayAudio.src = birthdayAudioUrl;
  birthdayAudio.load();
  document.getElementById("birthday-track-name").textContent = file.name.replace(/\.[^.]+$/, "");
  birthdayAudioStatus.textContent = "Your song is ready. Press play when you are ready.";
  birthdayAudioPlay.disabled = false;
  birthdayAudioPlay.textContent = "▶";
  birthdayAudioPlay.setAttribute("aria-label", "Play birthday song");
  birthdayMusicCard.classList.remove("is-playing");
  event.target.value = "";
});

birthdayAudioPlay.addEventListener("click", async () => {
  if (!birthdayAudio.src) return;
  if (birthdayAudio.paused) {
    try {
      await birthdayAudio.play();
    } catch (error) {
      birthdayAudioStatus.textContent = "This audio file could not be played. Try another music file.";
    }
  } else {
    birthdayAudio.pause();
  }
});
birthdayAudio.addEventListener("play", () => {
  birthdayAudioPlay.textContent = "Ⅱ";
  birthdayAudioPlay.setAttribute("aria-label", "Pause birthday song");
  birthdayMusicCard.classList.add("is-playing");
});
birthdayAudio.addEventListener("pause", () => {
  birthdayAudioPlay.textContent = "▶";
  birthdayAudioPlay.setAttribute("aria-label", "Play birthday song");
  birthdayMusicCard.classList.remove("is-playing");
});
birthdayAudio.addEventListener("loadedmetadata", () => {
  birthdayAudioProgress.max = String(birthdayAudio.duration || 0);
  document.getElementById("birthday-audio-duration").textContent = formatAudioTime(birthdayAudio.duration);
});
birthdayAudio.addEventListener("timeupdate", () => {
  birthdayAudioProgress.value = String(birthdayAudio.currentTime);
  document.getElementById("birthday-audio-current").textContent = formatAudioTime(birthdayAudio.currentTime);
});
birthdayAudio.addEventListener("ended", () => {
  birthdayAudioMusicReset();
});
birthdayAudioProgress.addEventListener("input", () => {
  if (Number.isFinite(birthdayAudio.duration)) birthdayAudio.currentTime = Number(birthdayAudioProgress.value);
});

function birthdayAudioMusicReset() {
  birthdayMusicCard.classList.remove("is-playing");
  birthdayAudioPlay.textContent = "▶";
  birthdayAudioPlay.setAttribute("aria-label", "Play birthday song");
}

const birthdayVideoInput = document.getElementById("birthday-video-upload");
const birthdayVideoPlayer = document.getElementById("birthday-video-player");
const birthdayVideoPlaceholder = document.getElementById("birthday-video-placeholder");
const birthdayVideoSoundButton = document.getElementById("birthday-video-sound");
const birthdayVideoVolume = document.getElementById("birthday-video-volume");
const birthdayVideoVolumeLabel = document.getElementById("birthday-video-volume-label");
const birthdayVideoStatus = document.getElementById("birthday-video-status");
let birthdayVideoUrl = null;
let birthdayVideoSelectedThisSession = false;

function openBirthdayVideoDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("This browser does not support local video storage."));
      return;
    }
    const request = indexedDB.open("story-box-media", 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains("videos")) database.createObjectStore("videos");
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error || new Error("Could not open local video storage."));
    request.onblocked = () => reject(new Error("Local video storage is busy in another tab."));
  });
}

const birthdayVideoDatabasePromise = openBirthdayVideoDatabase();

function saveBirthdayVideo(file) {
  return birthdayVideoDatabasePromise.then(database => new Promise((resolve, reject) => {
    const transaction = database.transaction("videos", "readwrite");
    transaction.objectStore("videos").put({ blob: file, name: file.name }, "birthday-video");
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not save this video."));
    transaction.onabort = () => reject(transaction.error || new Error("Saving this video was interrupted."));
  }));
}

function getSavedBirthdayVideo() {
  return birthdayVideoDatabasePromise.then(database => new Promise((resolve, reject) => {
    const transaction = database.transaction("videos", "readonly");
    const request = transaction.objectStore("videos").get("birthday-video");
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("Could not restore the saved video."));
    transaction.onabort = () => reject(transaction.error || new Error("Reading saved video storage was interrupted."));
  }));
}

function displayBirthdayVideo(savedVideo) {
  if (birthdayVideoUrl) URL.revokeObjectURL(birthdayVideoUrl);
  birthdayVideoUrl = URL.createObjectURL(savedVideo.blob);
  birthdayVideoPlayer.src = birthdayVideoUrl;
  birthdayVideoPlayer.hidden = false;
  birthdayVideoPlaceholder.hidden = true;
  birthdayVideoSoundButton.hidden = false;
  birthdayVideoVolumeLabel.hidden = false;
  birthdayVideoPlayer.muted = false;
  birthdayVideoPlayer.volume = Number(birthdayVideoVolume.value);
}

birthdayVideoInput.addEventListener("change", async event => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("video/")) {
    birthdayVideoStatus.textContent = "Choose a video file to add your memories.";
    event.target.value = "";
    return;
  }
  birthdayVideoSelectedThisSession = true;
  birthdayVideoStatus.textContent = "Saving your video in this browser…";
  try {
    await saveBirthdayVideo(file);
    displayBirthdayVideo({ blob: file, name: file.name });
    birthdayVideoStatus.textContent = `${file.name} is saved on this device. Tap “PLAY WITH SOUND” to enable audio.`;
  } catch (error) {
    displayBirthdayVideo({ blob: file, name: file.name });
    birthdayVideoStatus.textContent = `This video is available for this visit, but couldn't be saved: ${error.message}`;
  } finally {
    event.target.value = "";
  }
});

birthdayVideoSoundButton.addEventListener("click", async () => {
  if (Number(birthdayVideoVolume.value) === 0) birthdayVideoVolume.value = "1";
  birthdayVideoPlayer.muted = false;
  birthdayVideoPlayer.volume = Number(birthdayVideoVolume.value);
  try {
    await birthdayVideoPlayer.play();
    birthdayVideoStatus.textContent = "Video is playing unmuted. If you hear nothing, check the video's sound track and your device volume.";
    const source = birthdayVideoPlayer.currentSrc;
    window.setTimeout(() => {
      if (birthdayVideoPlayer.paused || birthdayVideoPlayer.currentSrc !== source) return;
      const hasAudio = "audioTracks" in birthdayVideoPlayer
        ? birthdayVideoPlayer.audioTracks.length > 0
        : "mozHasAudio" in birthdayVideoPlayer
          ? birthdayVideoPlayer.mozHasAudio
          : "webkitAudioDecodedByteCount" in birthdayVideoPlayer
            ? birthdayVideoPlayer.webkitAudioDecodedByteCount > 0
            : null;
      if (hasAudio === false) {
        birthdayVideoStatus.textContent = "No sound reached the player. Check the original audio, device volume, or re-export as MP4 with H.264 video and AAC audio.";
      }
    }, 1800);
  } catch (error) {
    birthdayVideoStatus.textContent = `Couldn't start video playback: ${error.message}`;
  }
});

birthdayVideoVolume.addEventListener("input", () => {
  birthdayVideoPlayer.volume = Number(birthdayVideoVolume.value);
  birthdayVideoPlayer.muted = birthdayVideoPlayer.volume === 0;
});

getSavedBirthdayVideo().then(savedVideo => {
  if (!savedVideo || birthdayVideoSelectedThisSession) return;
  displayBirthdayVideo(savedVideo);
  birthdayVideoStatus.textContent = `${savedVideo.name} restored from this browser. Tap “PLAY WITH SOUND” to listen.`;
}).catch(error => {
  birthdayVideoStatus.textContent = `Saved video storage is unavailable: ${error.message}`;
});

document.getElementById("mystery-gift-box").addEventListener("click", event => {
  if (event.target.closest(".mystery-gift-message")) return;
  const box = event.currentTarget;
  const isOpen = box.classList.toggle("is-open");
  box.setAttribute("aria-expanded", String(isOpen));
  document.getElementById("mystery-gift-message").hidden = !isOpen;
  document.getElementById("mystery-gift-hint").textContent = isOpen ? "A LITTLE LOVE, WRAPPED JUST FOR YOU" : "TAP THE GIFT TO OPEN IT";
});

function releaseBirthdayConfetti() {
  const container = document.getElementById("birthday-confetti");
  const symbols = ["♡", "✦", "✧", "♥", "·"];
  for (let index = 0; index < 32; index += 1) {
    const particle = document.createElement("i");
    particle.textContent = symbols[index % symbols.length];
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 0.7}s`;
    particle.style.fontSize = `${10 + Math.random() * 13}px`;
    container.append(particle);
    window.setTimeout(() => particle.remove(), 3300);
  }
}

document.getElementById("birthday-celebrate-button").addEventListener("click", releaseBirthdayConfetti);
const collectHearts = Array.from(document.querySelectorAll(".collect-heart"));
collectHearts.forEach(heart => heart.addEventListener("click", () => {
  if (heart.disabled) return;
  heart.disabled = true;
  heart.classList.add("is-collected");
  const collected = collectHearts.filter(item => item.disabled).length;
  document.getElementById("heart-game-count").textContent = String(collected);
  document.getElementById("heart-game-progress").style.width = `${(collected / collectHearts.length) * 100}%`;
  document.getElementById("heart-game-message").textContent = collected === collectHearts.length
    ? "You found every heart. Here's one more: you are so loved. ♡"
    : `${collectHearts.length - collected} little heart${collectHearts.length - collected === 1 ? "" : "s"} still waiting for you.`;
}));

const birthdayCandles = Array.from(document.querySelectorAll(".birthday-candle"));
birthdayCandles.forEach(candle => candle.addEventListener("click", () => {
  candle.classList.add("is-blown");
  candle.disabled = true;
  const candlesOut = birthdayCandles.every(item => item.disabled);
  if (candlesOut) {
    document.getElementById("birthday-wish-message").textContent = "All the candles are out. Hold your wish close. ♡";
    document.getElementById("birthday-wish-button").hidden = false;
  }
}));
document.getElementById("birthday-wish-button").addEventListener("click", event => {
  event.currentTarget.disabled = true;
  document.getElementById("birthday-wish-message").textContent = "Your birthday wish is on its way. ✨";
  document.getElementById("birthday-wish-message").classList.add("is-wished");
  releaseBirthdayConfetti();
});

document.getElementById("birthday-name-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("birthday-name").value.trim();
  if (!name) {
    document.getElementById("birthday-name-status").textContent = "Enter your name to open the wishes.";
    return;
  }
  document.getElementById("birthday-personal-greeting").textContent = `For you, ${name} — three little wishes from my heart.`;
  document.getElementById("birthday-final-reveal").hidden = false;
  document.getElementById("birthday-name-status").textContent = "Your last surprise is ready. Open each heart.";
});
document.querySelectorAll(".birthday-heart-card").forEach(card => card.addEventListener("click", () => {
  const isOpen = card.getAttribute("aria-expanded") !== "true";
  card.setAttribute("aria-expanded", String(isOpen));
}));

window.addEventListener("popstate", () => {
  const pageIndex = pageIndexByHash.get(location.hash);
  showPage(pageIndex === undefined ? 0 : pageIndex, false);
});

document.addEventListener("keydown", event => {
  if (!document.body.classList.contains("page-mode") || !guidePanel.hidden || !lightbox.hidden) return;
  if (event.target.closest("a, button, input, textarea, select")) return;
  const currentPage = storyPages.findIndex(page => page.id === document.body.dataset.page);
  if (event.key === "ArrowLeft" || event.key === "PageUp") showPage(currentPage - 1, true);
  if (event.key === "ArrowRight" || event.key === "PageDown") showPage(currentPage + 1, true);
});

let swipeStartX = null;
document.addEventListener("pointerdown", event => {
  if (event.pointerType !== "touch" || event.target.closest("a, button, input, textarea, select")) return;
  swipeStartX = event.clientX;
});
document.addEventListener("pointerup", event => {
  if (swipeStartX === null) return;
  const distance = event.clientX - swipeStartX;
  swipeStartX = null;
  if (Math.abs(distance) < 60 || !guidePanel.hidden || !lightbox.hidden) return;
  const currentPage = storyPages.findIndex(page => page.id === document.body.dataset.page);
  showPage(currentPage + (distance < 0 ? 1 : -1), true);
});

const initialPageIndex = pageIndexByHash.get(location.hash);
showPage(initialPageIndex === undefined ? 0 : initialPageIndex, false);
