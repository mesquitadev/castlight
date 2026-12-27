var SIDECAR_URL = window.location.origin;

var FIT_CSS = {
  cover: "cover",
  contain: "contain",
  stretch: "100% 100%",
  center: "auto",
};

function createRenderer(contentLayer, backgroundLayer) {
  var currentVideo = null;
  var currentTheme = null;
  var themeLayer = document.getElementById("theme-bg");

  function fadeContent(callback) {
    contentLayer.classList.add("fade-out");
    contentLayer.classList.remove("fade-in");
    setTimeout(function() {
      callback();
      contentLayer.classList.remove("fade-out");
      contentLayer.classList.add("fade-in");
    }, 300);
  }

  function applyThemeToElement(el, theme) {
    if (!theme || !el) return;
    if (theme.fontFamily) el.style.fontFamily = theme.fontFamily;
    if (theme.fontSize) el.style.fontSize = theme.fontSize;
    if (theme.fontColor) el.style.color = theme.fontColor;
    if (theme.fontWeight) el.style.fontWeight = theme.fontWeight;
    if (theme.textShadow) el.style.textShadow = theme.textShadow;
    if (theme.textAlign) el.style.textAlign = theme.textAlign;
  }

  function showThemeBackground(theme) {
    if (!themeLayer || !theme) return;
    var fit = theme.backgroundFit || "cover";
    var bgSize = FIT_CSS[fit] || "cover";

    if (theme.backgroundType === "color") {
      themeLayer.style.backgroundImage = "none";
      themeLayer.style.backgroundColor = theme.backgroundValue;
      themeLayer.innerHTML = "";
    } else if (theme.backgroundType === "image") {
      themeLayer.style.backgroundImage = "url(" + SIDECAR_URL + theme.backgroundValue + ")";
      themeLayer.style.backgroundSize = bgSize;
      themeLayer.style.backgroundPosition = "center";
      themeLayer.style.backgroundRepeat = "no-repeat";
      themeLayer.innerHTML = "";
    } else if (theme.backgroundType === "video") {
      themeLayer.style.backgroundImage = "none";
      themeLayer.style.backgroundColor = "";
      var objFit = fit === "stretch" ? "fill" : fit === "center" ? "none" : fit;
      themeLayer.innerHTML = '<video src="' + SIDECAR_URL + theme.backgroundValue + '" autoplay loop muted playsinline style="width:100%;height:100%;object-fit:' + objFit + ';"></video>';
    }
    themeLayer.classList.add("active");
  }

  function hideThemeBackground() {
    if (!themeLayer) return;
    themeLayer.classList.remove("active");
    // Clean up after fade out
    setTimeout(function() {
      if (!themeLayer.classList.contains("active")) {
        themeLayer.style.backgroundImage = "none";
        themeLayer.style.backgroundColor = "";
        themeLayer.innerHTML = "";
      }
    }, 400);
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function renderLyrics(data) {
    var theme = data.theme || null;
    currentTheme = theme;
    if (theme) {
      showThemeBackground(theme);
    }
    fadeContent(function() {
      var el = document.createElement("div");
      el.className = "content-text";
      el.textContent = data.section.text;
      applyThemeToElement(el, theme);
      contentLayer.innerHTML = "";
      contentLayer.appendChild(el);
    });
  }

  function renderBible(data) {
    var theme = data.theme || null;
    currentTheme = theme;
    if (theme) {
      showThemeBackground(theme);
    }
    fadeContent(function() {
      var verseText = data.verses.map(function(v) { return '<sup>' + v.verse + '</sup> ' + escapeHtml(v.text); }).join(" ");
      var ref = data.reference.book + ' ' + data.reference.chapter + ':' + data.reference.verseStart + (data.reference.verseEnd ? '-' + data.reference.verseEnd : '');
      contentLayer.innerHTML = '<div class="content-text" style="font-size:clamp(1.5rem,4vw,4rem);">' + verseText + '</div><div class="bible-reference">' + escapeHtml(ref) + ' — ' + data.reference.version.toUpperCase() + '</div>';
      var textEl = contentLayer.querySelector(".content-text");
      applyThemeToElement(textEl, theme);
      var refEl = contentLayer.querySelector(".bible-reference");
      if (refEl && theme && theme.fontColor) refEl.style.color = theme.fontColor;
    });
  }

  function renderSlide(data) {
    var url = SIDECAR_URL + data.slides[data.currentIndex];
    hideThemeBackground();
    fadeContent(function() {
      contentLayer.innerHTML = '<img class="slide-image" src="' + url + '" alt="Slide ' + (data.currentIndex + 1) + '" />';
    });
  }

  function renderImage(data) {
    var url = SIDECAR_URL + data.url;
    hideThemeBackground();
    fadeContent(function() {
      contentLayer.innerHTML = '<img class="slide-image" src="' + url + '" alt="' + escapeHtml(data.filename) + '" />';
    });
  }

  function renderVideo(data, enableAudio) {
    var url = SIDECAR_URL + data.url;
    if (data.action === "play") {
      hideThemeBackground();
      if (currentVideo && currentVideo.src.endsWith(data.url)) {
        currentVideo.currentTime = data.timestamp || 0;
        currentVideo.play();
        return;
      }
      fadeContent(function() {
        contentLayer.innerHTML = '<video class="video-player" ' + (enableAudio ? '' : 'muted') + ' autoplay></video>';
        currentVideo = contentLayer.querySelector("video");
        currentVideo.src = url;
        currentVideo.currentTime = data.timestamp || 0;
        currentVideo.play();
      });
    } else if (data.action === "pause" && currentVideo) {
      currentVideo.pause();
    } else if (data.action === "seek" && currentVideo) {
      currentVideo.currentTime = data.timestamp || 0;
    }
  }

  function renderNotice(data) {
    hideThemeBackground();
    fadeContent(function() {
      contentLayer.innerHTML = '<div class="notice-card"><h2>' + escapeHtml(data.title) + '</h2><p>' + escapeHtml(data.body) + '</p></div>';
    });
  }

  function clearContent() {
    currentTheme = null;
    hideThemeBackground();
    fadeContent(function() {
      contentLayer.innerHTML = "";
      if (currentVideo) { currentVideo.pause(); currentVideo.src = ""; currentVideo = null; }
    });
  }

  function setBackground(data) {
    if (!backgroundLayer) return;
    var fit = data.fit || "cover";
    var bgSize = FIT_CSS[fit] || "cover";

    if (data.type === "color") {
      backgroundLayer.style.backgroundImage = "none";
      backgroundLayer.style.backgroundColor = data.value;
      backgroundLayer.style.backgroundSize = "";
      backgroundLayer.innerHTML = "";
    } else if (data.type === "gradient") {
      backgroundLayer.style.backgroundImage = data.value;
      backgroundLayer.style.backgroundSize = "";
      backgroundLayer.innerHTML = "";
    } else if (data.type === "image") {
      backgroundLayer.style.backgroundImage = 'url(' + SIDECAR_URL + data.value + ')';
      backgroundLayer.style.backgroundSize = bgSize;
      backgroundLayer.style.backgroundPosition = "center";
      backgroundLayer.style.backgroundRepeat = "no-repeat";
      backgroundLayer.innerHTML = "";
    } else if (data.type === "video") {
      backgroundLayer.style.backgroundImage = "none";
      backgroundLayer.style.backgroundSize = "";
      var objFit = fit === "stretch" ? "fill" : fit === "center" ? "none" : fit;
      backgroundLayer.innerHTML = '<video src="' + SIDECAR_URL + data.value + '" autoplay loop muted playsinline style="width:100%;height:100%;object-fit:' + objFit + ';"></video>';
    }
  }

  function setProjectionArea(area) {
    var container = document.querySelector(".screen-container");
    if (!container) return;
    if (!area.enabled) {
      container.style.top = "0";
      container.style.bottom = "0";
      container.style.left = "0";
      container.style.right = "0";
      container.style.width = "100vw";
      container.style.height = "100vh";
      container.style.position = "fixed";
      container.style.transform = "none";
    } else {
      container.style.position = "fixed";
      container.style.top = area.top + "%";
      container.style.bottom = area.bottom + "%";
      container.style.left = area.left + "%";
      container.style.right = area.right + "%";
      container.style.width = "auto";
      container.style.height = "auto";
      container.style.transform = "none";
    }
  }

  return {
    renderLyrics: renderLyrics,
    renderBible: renderBible,
    renderSlide: renderSlide,
    renderImage: renderImage,
    renderVideo: renderVideo,
    renderNotice: renderNotice,
    clearContent: clearContent,
    setBackground: setBackground,
    setProjectionArea: setProjectionArea,
  };
}

function setupFullscreen() {
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(function() {});
    } else {
      document.exitFullscreen();
    }
  }

  // Keyboard: F11 or F
  document.addEventListener("keydown", function(e) {
    if (e.key === "F11" || (e.key === "f" && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  // Small button in the corner
  var btn = document.createElement("button");
  btn.id = "fullscreen-btn";
  btn.title = "Tela cheia (F11 ou F)";
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  btn.style.cssText = "position:fixed;bottom:12px;right:12px;z-index:100;background:rgba(0,0,0,0.5);border:none;border-radius:8px;padding:8px;cursor:pointer;opacity:0;transition:opacity 0.3s;";
  document.body.appendChild(btn);
  btn.addEventListener("click", toggleFullscreen);

  // Show on hover near bottom-right, hide otherwise
  document.addEventListener("mousemove", function(e) {
    if (e.clientX > window.innerWidth - 80 && e.clientY > window.innerHeight - 80) {
      btn.style.opacity = "0.7";
    } else {
      btn.style.opacity = "0";
    }
  });

  // Update icon when fullscreen changes
  document.addEventListener("fullscreenchange", function() {
    if (document.fullscreenElement) {
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M4 14h6v6m10-10h-6V4M4 10h6V4m10 10h-6v6"/></svg>';
    } else {
      btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    }
  });
}

function bindScreenEvents(socket, renderer, options) {
  setupFullscreen();
  var enableAudio = options && options.enableAudio ? true : false;
  socket.on("content:lyrics", function(data) { renderer.renderLyrics(data); });
  socket.on("content:bible", function(data) { renderer.renderBible(data); });
  socket.on("content:slide", function(data) { renderer.renderSlide(data); });
  socket.on("content:image", function(data) { renderer.renderImage(data); });
  socket.on("content:video", function(data) { renderer.renderVideo(data, enableAudio); });
  socket.on("content:notice", function(data) { renderer.renderNotice(data); });
  socket.on("content:clear", function() { renderer.clearContent(); });
  socket.on("background:change", function(data) { renderer.setBackground(data); });
  socket.on("projection:area", function(data) { renderer.setProjectionArea(data); });
}
