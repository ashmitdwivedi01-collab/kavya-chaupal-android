/* KAVYA CHAUPAL v2.0.0 — MODULE JS 09E: SWAR-SABHA LIVE ROOM, FOOTER & DRAWER UI RENDERER */
"use strict";
  // ==================== 8. LIVE ROOM RENDERER ====================
  function renderSwarSabhaRoom() {
    if (ssState._touchActiveUntil && Date.now() < ssState._touchActiveUntil) {
      ssState._deferredRoomRender = true;
      return;
    }
    var room = ssState.activeRoom;
    var body = document.getElementById("ss24-body");
    var livePill = document.getElementById("ss24-hdr-live-pill");
    var sub = document.getElementById("ss24-hdr-sub");
    var hdrBtns = document.getElementById("ss24-hdr-btns-wrap");
    if (!room || !body) return;

    var ovSync = document.getElementById("kc-ss24-overlay");
    if (ovSync) ssState.minimized = ovSync.classList.contains("minimized");
    var me = ssGetMyIdentity();
    var amHostOrAdm = ssIsExactRoomCreator(room, me);
    var amEmergAdm = !amHostOrAdm && ssIsAppAdmin();
    var canMod = ssCanModerateRoom(room, me);
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");

    if (livePill) livePill.style.display = "inline-flex";
    var sfuPill = document.getElementById("ss24-sfu-pill");
    if (sfuPill) {
      sfuPill.style.display = ssState.sfuActive ? "inline-flex" : "none";
      if (ssState.sfuActive) {
        var sSt = (ssState.sfuPc && ssState.sfuPc.iceConnectionState) || "";
        sfuPill.textContent = (sSt === "connected" || sSt === "completed") ? (ssState.engineMode === "speaker" ? "🎙️ मंच इंजन (SFU)" : "🎧 श्रोता इंजन (SFU)") : "🔄 जुड़ रहा है…";
      }
    }
    if (hdrBtns) {
      var _miniQuickBtn = ssState.minimized
        ? (amSpeaker
            ? '<button type="button" class="ss-hdr-pill ' + (ssState.muted ? '' : 'gold') + '" onclick="ssToggleMic()">' + (ssState.muted ? '🔇' : '🎙️') + '</button>'
            : '<button type="button" class="ss-hdr-pill ' + (ssState.speakerAudioMuted ? '' : 'gold') + '" onclick="ssToggleSpeakerAudio()">' + (ssState.speakerAudioMuted ? '🔇' : '🔊') + '</button>')
        : '';
      var _amSpkHdr = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      var _earBtn = (!ssState.minimized && _amSpkHdr && window.KCAndroidAudio)
        ? ('<button type="button" class="ss-hdr-pill ' + (ssState.useEarpiece ? "gold" : "") + '" onclick="ssToggleAudioOutputRoute()">' + (ssState.useEarpiece ? "👂 कान" : "🔊 स्पीकर") + '</button>')
        : '';
      var _hdrHtml =
        _miniQuickBtn +
        _earBtn +
        '<button type="button" id="ss24-mini-btn" class="ss-hdr-pill" onclick="ssToggleMinimize()">' + (ssState.minimized ? "⛶ विस्तार" : "लघु") + '</button>' +
        '<button type="button" id="ss24-close-btn" class="ss-hdr-pill danger" onclick="ssCloseOrLeave()">🚪 बाहर</button>' +
        (!ssState.minimized && amHostOrAdm ? '<button type="button" class="ss-hdr-pill" style="background:#991B1B;border-color:#FCA5A5;color:#FFF;" onclick="ssConfirmEndSabhaDialog()">⏹️ समाप्त</button>' : (!ssState.minimized && amEmergAdm ? '<button type="button" class="ss-hdr-pill" style="background:#991B1B;border-color:#FCA5A5;color:#FFF;" onclick="ssConfirmEndSabhaDialog()">⏹️ समाप्त (एडमिन)</button>' : ''));
      if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(hdrBtns, _hdrHtml);
      else hdrBtns.innerHTML = _hdrHtml;
    }

    var allParts = Object.keys(ssState.participants).map(function(k) { return ssState.participants[k]; });
    var roleRank = { host: 1, cohost: 2, speaker: 3, listener: 4 };
    var speakers = allParts.filter(function(p) { return p.role === "host" || p.role === "cohost" || p.role === "speaker"; })
      .sort(function(a, b) { return ((roleRank[a.role] || 9) - (roleRank[b.role] || 9)) || String(a.peerId || "").localeCompare(String(b.peerId || "")); });
    // [v158 EXACT LISTENER RENDER]: Non-moderators render Host's authoritative synced listenersPreview directly (with avatar/handRaised & zero stage duplicates)!
    var spIdSet = {};
    speakers.forEach(function(sX) { if (sX && sX.peerId) spIdSet[sX.peerId] = true; });
    var listeners = [];
    var seenLs = {};
    if (!ssState.unsubParts && room && Array.isArray(room.listenersPreview) && room.listenersSyncedAt) {
      room.listenersPreview.forEach(function(lp) {
        if (!lp || !lp.peerId || spIdSet[lp.peerId] || seenLs[lp.peerId]) return;
        seenLs[lp.peerId] = true;
        var locL = ssState.participants[lp.peerId];
        listeners.push({ peerId: lp.peerId, name: lp.name || (locL && locL.name) || "श्रोता", photo: lp.photo || (locL && locL.photo) || "", role: "listener", handRaised: !!lp.handRaised });
      });
      if (!amSpeaker && ssState.myPeerId && !spIdSet[ssState.myPeerId] && !seenLs[ssState.myPeerId] && ssState.participants[ssState.myPeerId]) {
        seenLs[ssState.myPeerId] = true;
        listeners.push(ssState.participants[ssState.myPeerId]);
      }
    } else {
      allParts.forEach(function(p) {
        if (!p || !p.peerId || spIdSet[p.peerId] || seenLs[p.peerId]) return;
        if (p.role === "host" || p.role === "cohost" || p.role === "speaker") return;
        seenLs[p.peerId] = true;
        listeners.push(p);
      });
      if (room && Array.isArray(room.listenersPreview) && room.listenersPreview.length) {
        room.listenersPreview.forEach(function(lp) {
          if (!lp || !lp.peerId || spIdSet[lp.peerId] || seenLs[lp.peerId]) return;
          seenLs[lp.peerId] = true;
          listeners.push({ peerId: lp.peerId, name: lp.name || "श्रोता", photo: lp.photo || "", role: "listener", handRaised: !!lp.handRaised });
        });
      }
    }
    var displayListenerCount = (room && room.listenersSyncedAt && !ssState.unsubParts)
      ? Math.max(listeners.length, Number(room.listenerCount || 0))
      : listeners.length;
    var raisedHands = allParts.filter(function(p) { return p && p.handRaised; });

    if (sub) sub.textContent = room.title + " • " + speakers.length + " मंच पर • " + displayListenerCount + " श्रोता";

    var timerText = "⏱️ 03:00";
    if (room.timerEndAt && room.timerEndAt > ssServerNow()) {
      timerText = "⏱️ " + ssFmtSec(Math.ceil((room.timerEndAt - ssServerNow()) / 1000));
    }

    var ytBridgeHTML = "";
    if (room.youtubeId && !amSpeaker) {
      ytBridgeHTML =
        '<div class="ss-yt-audio-bridge">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:7px;">' +
            '<strong style="font-size:12.5px; color:#FCE49C;">🌐 महा-सभा सजीव ध्वनि-प्रवाह</strong>' +
            '<a href="https://www.youtube.com/watch?v=' + ssEsc(room.youtubeId) + '" target="_blank" rel="noopener" class="ss-hdr-pill" style="text-decoration:none;">↗ यूट्यूब</a>' +
          '</div>' +
          '<div style="position:relative; width:100%; height:62px; border-radius:11px; overflow:hidden; border:1px solid rgba(247,220,139,0.45); background:#090406;">' +
            '<iframe src="https://www.youtube.com/embed/' + ssEsc(room.youtubeId) + '?autoplay=1&rel=0&playsinline=1&modestbranding=1" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen style="width:100%; height:100%; border:0;"></iframe>' +
          '</div>' +
        '</div>';
    }

    var roomMusicBannerHTML = "";
    if (room.roomMusic && room.roomMusic.playing && room.roomMusic.trackName) {
      roomMusicBannerHTML =
        '<div class="ss-mandap-card" style="padding:8px 11px; border-color:rgba(253,224,71,0.65); background:linear-gradient(135deg,rgba(123,22,32,0.55),rgba(180,83,9,0.28)); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">' +
          '<div style="font-size:12px; color:#FEF08A; font-weight:800;">🎵 सभा संगीत सजीव: ' + ssEsc(room.roomMusic.trackName) + (room.roomMusic.startedBy ? (' <span style="font-weight:600; opacity:0.85;">(' + ssEsc(room.roomMusic.startedBy) + ')</span>') : '') + '</div>' +
          '<div style="display:flex; gap:5px;">' +
            '<button type="button" class="ss-hdr-pill" onclick="ssToggleLocalMusicMute()">' + (ssState.localMusicMuted ? "🔊 मेरे लिए चालू" : "🔇 मेरे लिए बंद") + '</button>' +
            (amSpeaker ? '<button type="button" class="ss-hdr-pill danger" onclick="ssStopRealMusic()">⏹️ सबके लिए बंद</button>' : '') +
          '</div>' +
        '</div>';
    }

    var pinnedHTML = "";
    if (room.pinnedText) {
      pinnedHTML =
        '<div class="ss-pinned-poem">' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
            '<strong data-kc-no-i18n="1" style="color:#7B1620; font-size:13.5px;">📜 ' + ssEsc(room.pinnedTitle || "काव्य-पट्ट") + (room.pinnedPoet ? " — " + ssEsc(room.pinnedPoet) : "") + '</strong>' +
            (canMod ? '<button type="button" class="sm-btn del" onclick="ssClearPinnedPoem()">✕ हटाएँ</button>' : '') +
          '</div>' +
          '<div class="ss-pinned-poem-text">' + ssEsc(room.pinnedText) + '</div>' +
        '</div>';
    }

    var hostModBar = ssState.hostToolsOpen
      ? (canMod
          ? '<div class="ss-host-bar" style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(247,220,139,0.28);">' +
              '<button type="button" class="ss-hdr-pill" onclick="ssMuteAllSpeakers()">🔇 सबको मौन</button>' +
              '<button type="button" class="ss-hdr-pill" onclick="ssToggleAllowRequests()">' + (room.allowRequests !== false ? "✋ अनुरोध: ON" : "🔒 अनुरोध: OFF") + '</button>' +
              (canMod ? '<button type="button" class="ss-hdr-pill ' + (ssState.isRecording ? "danger" : "gold") + '" onclick="ssToggleRecordingManual()">' + (ssState.isRecording ? "⏹️ REC रोकें" : "⏺️ रिकॉर्ड शुरू") + '</button>' : '') +
              '<button type="button" class="ss-hdr-pill" onclick="ssResyncAllAudioPeers()">↻ ऑडियो सिंक</button>' +
              '<select onchange="ssChangeNetMode(this.value)" class="kc-net-select-pill">' +
                '<option value="2g" ' + (ssState.netMode === "2g" ? "selected" : "") + '>📶 24k</option>' +
                '<option value="3g" ' + (ssState.netMode === "3g" ? "selected" : "") + '>📶 36k</option>' +
                '<option value="hd" ' + (ssState.netMode === "hd" ? "selected" : "") + '>📶 HD</option>' +
              '</select>' +
            '</div>'
          : '<div class="ss-host-bar" style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(247,220,139,0.28);">' +
              (ssCanMuteRoom(room, me) ? '<button type="button" class="ss-hdr-pill danger" onclick="ssMuteAllSpeakers()">🔇 सबको मौन (एडमिन)</button>' : '') +
              '<button type="button" class="ss-hdr-pill gold" onclick="ssUnlockAllRemoteAudio()">🔊 आवाज़ अनलॉक</button>' +
              '<button type="button" class="ss-hdr-pill" onclick="ssResyncAllAudioPeers()">↻ ऑडियो सिंक</button>' +
            '</div>')
      : '';

    var speakersHTML = speakers.length
      ? speakers.map(function(sp) {
          var roleLabel = sp.role === "host" ? "👑 सूत्रधार" : (sp.role === "cohost" ? "⭐ सह-सूत्रधार" : "🎙️ वाचक");
          var roleCls = sp.role === "host" ? "host" : (sp.role === "cohost" ? "cohost" : "");
          var avUrl = ssResolveAvatarForParticipant(sp);
          var av = avUrl ? '<img src="' + ssEsc(avUrl) + '" alt="" />' : ssEsc((sp.name || "क").trim().slice(0, 2));
          var effMutedSp = (sp.peerId === ssState.myPeerId) ? !!ssState.muted : !!sp.muted;
          var tapHint = (sp.peerId === ssState.myPeerId)
            ? ('<div class="ss-self-tap-hint" style="font-size:9.5px; font-weight:800; color:' + (effMutedSp ? '#FCA5A5' : '#86EFAC') + '; margin-top:2px;">' + (effMutedSp ? '🔇 टैप: खोलें' : '🎙️ टैप: म्यूट') + '</div>')
            : ((canMod && sp.role !== "host") ? '<div style="font-size:9.5px; color:#FDE047; margin-top:2px;">⚙️ नियंत्रण</div>' : '');
          return '<div id="ss-tile-' + ssEsc(sp.peerId) + '" class="ss-avatar-tile" onclick="ssOpenMemberControlSheet(kcSafeDec(\'' + kcSafeArg(sp.peerId) + '\'))">' +
            (sp.onPhoneCall ? '<span style="position:absolute;top:5px;left:5px;background:#D97706;color:#FFFDF7;font-size:9px;font-weight:900;padding:1px 6px;border-radius:99px;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,0.45);">📞 कॉल पर</span>' : (sp.handRaised ? '<span style="position:absolute;top:5px;left:5px;background:#F59E0B;color:#240509;font-size:10px;font-weight:900;padding:1px 6px;border-radius:99px;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,0.4);">✋</span>' : '')) +
            '<span class="ss-mic-badge">' + (sp.onPhoneCall ? "📞" : (effMutedSp ? "🔇" : "🎙️")) + '</span>' +
            '<div class="ss-avatar-ring">' + av + '</div>' +
            '<span class="ss-role-tag ' + roleCls + '">' + roleLabel + '</span>' +
            '<div class="ss-tile-name">' + ssEsc(sp.name) + '</div>' +
            tapHint +
          '</div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.75);">मंच सक्रिय हो रहा है…</div>';

    var listenersHTML = listeners.length
      ? listeners.map(function(ls) {
          var lPhoto = ssResolveAvatarForParticipant(ls);
          var lAv = lPhoto
            ? '<img src="' + ssEsc(lPhoto) + '" alt="" referrerpolicy="no-referrer" style="width:24px;height:24px;border-radius:50%;object-fit:cover;border:1.5px solid #F7DC8B;flex-shrink:0;" />'
            : '<span style="width:24px;height:24px;border-radius:50%;display:inline-grid;place-items:center;background:#7B1620;color:#FEF08A;font-size:10px;font-weight:800;border:1.5px solid #F7DC8B;flex-shrink:0;">' + ssEsc((ls.name || "श").trim().slice(0, 1)) + '</span>';
          var invBadge = (ls.stageInviteRole && (!ls.stageInviteAt || (ssServerNow() - Number(ls.stageInviteAt) < 120000)))
            ? '<span style="font-size:9.5px; background:rgba(250,204,21,0.22); color:#FDE047; padding:1px 5px; border-radius:99px;">📩 आमन्त्रित</span>'
            : '';
          return '<div class="ss-listener-chip ' + (ls.handRaised ? "hand-up" : "") + '" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;" onclick="ssOpenMemberControlSheet(kcSafeDec(\'' + kcSafeArg(ls.peerId) + '\'))">' +
            lAv +
            '<span style="font-weight:700;">' + ssEsc(ls.name) + '</span>' +
            (ls.handRaised ? '<span title="बोलने का अनुरोध">✋</span>' : '') +
            invBadge +
            (canMod ? '<span style="font-size:10px; color:#FDE047;">▾</span>' : '') +
          '</div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.72);">श्रोता जुड़ रहे हैं — ऊपर ‘📲 शेयर’ से लिंक साझा करें।</div>';

    var inviteBannerHTML = "";
    if (!amSpeaker && ssState.stageInvite && ssState.stageInvite.role) {
      inviteBannerHTML =
        '<div class="ss-mandap-card" style="border:2px solid #FDE047; background:linear-gradient(135deg,rgba(180,83,9,0.52),rgba(123,22,32,0.72));">' +
          '<div style="font-size:13.5px; font-weight:900; color:#FEF08A; margin-bottom:4px;">📩 मंच पर आमन्त्रण प्राप्त हुआ!</div>' +
          '<div style="font-size:12px; color:#FFF9EC; margin-bottom:9px; line-height:1.45;"><strong>' + ssEsc(ssState.stageInvite.by || "सूत्रधार") + '</strong> ने आपको ' + (ssState.stageInvite.role === "cohost" ? "सह-सूत्रधार (Co-Host)" : "काव्य-वाचक (Speaker)") + ' के रूप में मंच पर आमन्त्रित किया है। मंच पर आपका माइक पहले बंद रहेगा।</div>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
            '<button type="button" class="ss-ctrl-btn active-gold" style="flex:1;" onclick="ssAcceptStageInvite()">✅ स्वीकार करें (मंच पर आएँ)</button>' +
            '<button type="button" class="ss-ctrl-btn muted" onclick="ssDeclineStageInvite()">✕ अभी नहीं</button>' +
          '</div>' +
        '</div>';
    }

    var hostPresentOnStage = !!(room && room.hostPeerId && ssState.participants && ssState.participants[room.hostPeerId]);
    var hostOfflineBannerHTML = (!hostPresentOnStage && room && room.hostPeerId && room.hostPeerId !== ssState.myPeerId && (Date.now() - ssState.joinedAtMs > 4500))
      ? '<div class="ss-mandap-card" style="padding:8px 11px; border-color:rgba(250,204,21,0.75); background:rgba(180,83,9,0.28); font-size:12px; color:#FEF08A; line-height:1.45;">⏳ <strong>सूत्रधार (' + ssEsc(room.hostName || "Host") + ') का नेटवर्क अस्थायी रूप से कटा है</strong> — सभा Cloudflare SFU पर निर्बाध चालू है। सह-सूत्रधार संचालन जारी रख सकते हैं और सूत्रधार लौटते ही स्वतः मंच संभाल लेंगे।</div>'
      : '';
    var netReconnBannerHTML = '<div id="ss-net-reconn-bar" style="display:' + (ssState.netReconnecting ? 'flex' : 'none') + '; align-items:center; justify-content:space-between; gap:8px; padding:8px 11px; margin-bottom:8px; border-radius:12px; background:rgba(185,28,28,0.42); border:1.5px solid #FCA5A5; color:#FEF2F2; font-size:12px; font-weight:700;"><span>🔄 नेटवर्क अस्थिर — ऑडियो स्वतः पुनः जोड़ा जा रहा है…</span><button type="button" class="ss-hdr-pill gold" onclick="ssResyncAllAudioPeers()">↻ अभी जोड़ें</button></div>';

    // [v95] Persistent 4-slot DOM Architecture inside #ss24-body (ZERO pinned-poem scroll jump & ZERO <audio> playback cutoff!)
    var _savedBodyScrollTop = body.scrollTop || 0;
    var slotTop = document.getElementById("ss-slot-top");
    var slotPinned = document.getElementById("ss-slot-pinned");
    var slotStage = document.getElementById("ss-slot-stage");
    var slotClips = document.getElementById("ss-slot-clips");
    if (!slotTop || !slotPinned || !slotStage || !slotClips || slotTop.parentNode !== body) {
      body.innerHTML =
        '<div id="ss-slot-top"></div>' +
        '<div id="ss-slot-pinned"></div>' +
        '<div id="ss-slot-stage"></div>' +
        '<div id="ss-slot-clips"></div>';
      slotTop = document.getElementById("ss-slot-top");
      slotPinned = document.getElementById("ss-slot-pinned");
      slotStage = document.getElementById("ss-slot-stage");
      slotClips = document.getElementById("ss-slot-clips");
    }

    var _existingTimerBadge = document.getElementById("ss-bell-timer-badge");
    var _stableTimerText = (_existingTimerBadge && room.timerEndAt && room.timerEndAt > ssServerNow()) ? _existingTimerBadge.textContent : timerText;
    var _roomStartMeta = (room.createdAt && typeof window.kcFormatDateTime === "function") ? ('<div style="font-size:11px; color:rgba(252,228,156,0.82); margin-top:2px;">🕒 आरम्भ: ' + ssEsc(window.kcFormatDateTime(room.createdAt, true)) + '</div>') : '';
    var _topHtml = netReconnBannerHTML + hostOfflineBannerHTML + inviteBannerHTML +
      '<div class="ss-mandap-card" style="padding:9px 11px;">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
          '<div style="flex:1; min-width:140px;"><div class="font-royal" style="font-size:17px; color:#FCE49C;">🪔 ' + ssEsc(room.title) + '</div>' + _roomStartMeta + '</div>' +
          '<div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">' +
            '<span id="ss-bell-timer-badge" class="ss-hdr-pill" style="background:rgba(250,204,21,0.18); color:#FDE047; padding:4px 8px;">' + _stableTimerText + '</span>' +
            (canMod ? '<button type="button" class="ss-hdr-pill" style="padding:4px 8px;" onclick="ssStart3MinBellTimer()">🔔 3-मि</button>' : '') +
            '<button type="button" class="ss-hdr-pill" style="background:rgba(21,128,61,0.48); border-color:#86EFAC; padding:4px 8px;" onclick="ssShareSpaceLink()">📲 शेयर</button>' +
            '<button type="button" class="ss-hdr-pill ' + (ssState.hostToolsOpen ? 'gold' : '') + '" style="padding:4px 8px;" onclick="ssToggleHostTools()">⚙️ ' + (ssState.hostToolsOpen ? 'बंद' : 'सेटअप') + '</button>' +
          '</div>' +
        '</div>' +
        hostModBar +
      '</div>' +
      ytBridgeHTML +
      roomMusicBannerHTML;

    var _stageHtml =
      '<div class="ss-mandap-card">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">🎙️ काव्य-मंच (सूत्रधार, सह-सूत्रधार व वाचक • ' + speakers.length + ')</strong>' +
          (canMod && raisedHands.length ? '<button type="button" class="ss-hdr-pill gold" onclick="ssToggleDrawer(\'hands\')">✋ ' + raisedHands.length + ' अनुरोध</button>' : '') +
        '</div>' +
        (canMod ? '<div style="font-size:11px; color:rgba(255,249,236,0.72); margin-top:3px;">किसी भी प्रतिभागी पर टैप कर उन्हें सह-सूत्रधार बनाएँ, मौन करें या सभा से हटाएँ।</div>' : '') +
        '<div class="ss-stage-grid">' + speakersHTML + '</div>' +
      '</div>' +
      '<div class="ss-mandap-card">' +
        '<strong style="font-size:13px; color:#FCE49C;">🎧 श्रोता-वृन्द (' + displayListenerCount + ')</strong>' +
        '<div class="ss-listeners-wrap">' + listenersHTML + '</div>' +
      '</div>';

    var _clipsHtml = (function() {
      var rClips = (room && Array.isArray(room.clips)) ? room.clips.filter(function(c) { return c && c.clipId; }) : [];
      if (!rClips.length) return '';
      return '<div class="ss-mandap-card" style="border-color:rgba(250,204,21,0.55);">' +
        '<strong style="font-size:13px; color:#FDE047;">🎙️ इस सभा के रिकॉर्डेड काव्यपाठ (' + rClips.length + ')</strong>' +
        '<div style="margin-top:6px;">' +
          rClips.map(function(cl) {
            var cUrl = ssState.replayUrlsById[cl.clipId] || "";
            return '<div style="padding:6px 8px; border-radius:10px; background:rgba(255,255,255,0.07); margin-bottom:5px;">' +
              '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">' +
                '<span style="font-size:12px; font-weight:700; color:#FFF9EC;">🎵 ' + ssEsc(cl.title || "काव्यपाठ") + (cl.audioUrl || cl.audioChunkCount > 0 ? ' <span style="color:#86EFAC;font-size:10px;">☁️</span>' : '') + '</span>' +
                '<div style="display:flex; gap:4px;">' +
                  '<button type="button" class="ss-hdr-pill gold" style="padding:3px 8px; font-size:11px;" onclick="ssPlayClipById(kcSafeDec(\'' + kcSafeArg(room.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">▶️ सुनें</button>' +
                  '<button type="button" class="ss-hdr-pill" style="padding:3px 8px; font-size:11px;" onclick="ssDownloadClipById(kcSafeDec(\'' + kcSafeArg(room.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">⬇️</button>' +
                  (canMod ? '<button type="button" class="ss-hdr-pill danger" style="padding:3px 7px; font-size:11px;" onclick="ssDeleteClipById(kcSafeDec(\'' + kcSafeArg(room.id) + '\'), kcSafeDec(\'' + kcSafeArg(cl.clipId) + '\'))">🗑️</button>' : '') +
                '</div>' +
              '</div>' +
              (cUrl ? '<audio class="ss-replay-audio" controls onplay="kcPauseOtherReplayAudios(this)" src="' + ssEsc(cUrl) + '" style="margin-top:5px;"></audio>' : '') +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';
    })();

    // [v118 ZERO-CHURN SEMANTIC DIFF]: Compare semantic HTML hash ONLY (ignores 220ms live `.speaking` class toggles so buttons NEVER get destroyed mid-tap!)
    var _setSlot = function(el, html) {
      if (!el) return;
      var sH = String(html || "");
      var sigH = (typeof window.kcFastHash === "function") ? window.kcFastHash(sH) : String(sH.length + ":" + sH.slice(0, 64));
      if (el.getAttribute("data-kc-sem-sig") === sigH && el.childNodes.length > 0) return;
      el.setAttribute("data-kc-sem-sig", sigH);
      el.innerHTML = sH;
    };
    _setSlot(slotTop, _topHtml);
    var _pinSig = String(room.pinnedTitle || "") + "|" + String(room.pinnedPoet || "") + "|" + String(room.pinnedText || "") + "|" + (canMod ? "1" : "0");
    if (slotPinned.getAttribute("data-pin-sig") !== _pinSig) {
      slotPinned.setAttribute("data-pin-sig", _pinSig);
      slotPinned.innerHTML = pinnedHTML;
    }
    _setSlot(slotStage, _stageHtml);
    var _hasPlayingClipAud = Array.prototype.some.call(slotClips.querySelectorAll("audio"), function(a) { return a && !a.paused && !a.ended; });
    if (!_hasPlayingClipAud || ssState._forceClipsRerender) {
      ssState._forceClipsRerender = false;
      _setSlot(slotClips, _clipsHtml);
    }
    if (_savedBodyScrollTop > 0 && Math.abs(body.scrollTop - _savedBodyScrollTop) > 4) {
      body.scrollTop = _savedBodyScrollTop;
    }

    renderSwarSabhaFooter();
    if (ssState.openDrawer === "hands") updateSwarSabhaHandsListInPlace();
  }

  function updateSwarSabhaHandsListInPlace() {
    var box = document.getElementById("ss24-hands-list");
    if (!box) return;
    var hands = Object.keys(ssState.participants).map(function(k) { return ssState.participants[k]; })
      .filter(function(p) { return p && p.handRaised; })
      .sort(function(a, b) { return Number(a.handRaisedAt || 0) - Number(b.handRaisedAt || 0); });
    var ttl = document.getElementById("ss24-hands-title");
    if (ttl) ttl.textContent = "✋ वाचन अनुमति कतार (" + hands.length + ")";
    var hHtml = hands.length
      ? hands.map(function(h, hIdx) {
          return '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; padding:8px 10px; border-radius:11px; background:rgba(255,255,255,0.08); margin-bottom:6px;">' +
            '<strong style="font-size:13px;"><span style="color:#FDE047;">#' + (hIdx + 1) + '</span> ✋ ' + ssEsc(h.name) + ' <span style="font-size:10px;opacity:0.8;">(' + (h.role === "listener" ? "श्रोता" : "मंच पर") + ')</span></strong>' +
            '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
              (h.role === "listener"
                ? '<button type="button" class="ss-hdr-pill gold" onclick="ssSetParticipantRole(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'),\'speaker\')">🎙️ मंच पर लाएँ</button>'
                : '<button type="button" class="ss-hdr-pill gold" onclick="ssDenyHandRequest(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'))">✅ बारी दी</button>') +
              (h.role === "listener"
                ? '<button type="button" class="ss-hdr-pill" style="border-color:#86EFAC;" onclick="ssInviteToStage(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'),\'speaker\')">📩 आमन्त्रण</button>'
                : '') +
              '<button type="button" class="ss-hdr-pill danger" onclick="ssDenyHandRequest(kcSafeDec(\'' + kcSafeArg(h.peerId) + '\'))">✕</button>' +
            '</div>' +
          '</div>';
        }).join("")
      : '<div style="font-size:12.5px; color:rgba(255,249,236,0.78); padding:6px 0;">अभी किसी श्रोता ने बोलने हेतु हाथ नहीं उठाया है।</div>';
    if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(box, hHtml);
    else box.innerHTML = hHtml;
  }

  function updateSwarSabhaChatListInPlace() {
    var listEl = document.getElementById("ss24-chat-list");
    if (!listEl) {
      if (ssState.openDrawer === "chat") renderSwarSabhaDrawer(true);
      return;
    }
    var _blkSs1 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
    var _visSs1 = ssState.chatMsgs.filter(function(m) { return !!m && (!_blkSs1.length || _blkSs1.indexOf(String(m.from || "").trim()) === -1); });
    listEl.innerHTML = _visSs1.length
      ? _visSs1.map(function(m) {
          return '<div class="ss-chat-msg" style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;"><span><strong style="color:#FCE49C;">' + ssEsc(m.from) + ':</strong> ' + ssEsc(m.text) + '</span><button type="button" style="background:none;border:none;color:#FCA5A5;font-size:11px;cursor:pointer;flex-shrink:0;padding:0 3px;" title="रिपोर्ट" onclick="if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'swarsabha_chat\', kcSafeDec(\'' + kcSafeArg(m.id || '') + '\'), kcSafeDec(\'' + kcSafeArg((m.text || '').slice(0, 60)) + '\'), kcSafeDec(\'' + kcSafeArg(m.from || '') + '\'))">🚩</button></div>';
        }).join("")
      : '<div style="font-size:12px; color:rgba(255,249,236,0.7); padding:6px 0;">सभा-संवाद आरम्भ करें…</div>';
    listEl.scrollTop = listEl.scrollHeight;
  }
  window.kcRefreshSwarSabhaChatAfterBlock = updateSwarSabhaChatListInPlace;

  function renderSwarSabhaFooter() {
    var dock = document.getElementById("ss24-footer-dock");
    if (!dock || !ssState.activeRoomId) return;
    dock.style.display = "block";
    var me = ssGetMyIdentity();
    var amSpeaker = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
    var amHostOrAdm = ssIsUserHostOfRoom(ssState.activeRoom, me) || ssIsAppAdmin();
    var canMod = ssCanModerateRoom(ssState.activeRoom, me);
    var handsCnt = Object.keys(ssState.participants).filter(function(k) {
      var p = ssState.participants[k]; return p && p.handRaised;
    }).length;
    var unreadTxt = (ssState.unreadChatCount > 0 && ssState.openDrawer !== "chat") ? (' (' + ssState.unreadChatCount + ')') : '';
    var hasPinned = !!(ssState.activeRoom && ssState.activeRoom.pinnedText);

    var canStepDown = (ssState.myRole === "speaker" || ssState.myRole === "cohost");
    var isRealMusicOn = !!(typeof window.kcGetActiveRealMusicId === "function" && window.kcGetActiveRealMusicId());
    var footerHtml =
      '<div class="ss-react-row">' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'👏\',\'वाह-वाह\')">👏 वाह</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'🙏\',\'नमन\')">🙏 नमन</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'🌹\',\'अद्भुत\')">🌹 अद्भुत</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'🪔\',\'ज्योतिर्मय\')">🪔 दीप</button>' +
        '<button type="button" class="ss-react-btn" onclick="ssSendDaad(\'✨\',\'अति-उत्तम\')">✨ उत्तम</button>' +
      '</div>' +
      '<div class="ss-ctrl-row-clean ' + (amSpeaker ? "has-7" : "") + '">' +
        (amSpeaker
          ? ('<button type="button" class="ss-ctrl-btn ' + (ssState.muted ? "muted" : "active-gold") + '" onclick="ssToggleMic()"><span class="ss-cb-ic">' + (ssState.muted ? "🔇" : "🎙️") + '</span><span class="ss-cb-lbl">' + (ssState.muted ? "खोलें" : "चालू") + '</span></button>' +
             '<button type="button" class="ss-ctrl-btn ' + (ssState.handRaised ? "active-gold" : "") + '" title="बोलने हेतु हाथ उठाएँ" onclick="ssToggleRaiseHand()"><span class="ss-cb-ic">✋</span><span class="ss-cb-lbl">' + (ssState.handRaised ? "उठा" : "हाथ") + '</span></button>')
          : '<button type="button" class="ss-ctrl-btn ' + (ssState.handRaised ? "active-gold" : "") + '" onclick="ssToggleRaiseHand()"><span class="ss-cb-ic">✋</span><span class="ss-cb-lbl">' + (ssState.handRaised ? "उठा" : "बोलें") + '</span></button>') +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.speakerAudioMuted ? "muted" : "") + '" title="आवाज़" onclick="ssToggleSpeakerAudio()"><span class="ss-cb-ic">' + (ssState.speakerAudioMuted ? "🔇" : "🔊") + '</span><span class="ss-cb-lbl">' + (ssState.speakerAudioMuted ? "मौन" : "आवाज़") + '</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "read" ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'read\')"><span class="ss-cb-ic">📖</span><span class="ss-cb-lbl">कविता</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "chat" || ssState.unreadChatCount > 0 ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'chat\')"><span class="ss-cb-ic">💬</span><span class="ss-cb-lbl">संवाद' + unreadTxt + '</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "music" || isRealMusicOn ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'music\')"><span class="ss-cb-ic">🎵</span><span class="ss-cb-lbl">' + (isRealMusicOn ? "ON" : "संगीत") + '</span></button>' +
        '<button type="button" class="ss-ctrl-btn ' + (ssState.openDrawer === "more" || ssState.openDrawer === "hands" || ssState.openDrawer === "pin" || ssState.openDrawer === "sfx" || (canMod && handsCnt > 0) ? "active-gold" : "") + '" onclick="ssToggleDrawer(\'more\')"><span class="ss-cb-ic">⋯</span><span class="ss-cb-lbl">' + (canMod && handsCnt > 0 ? ('कतार ' + handsCnt) : 'और') + '</span></button>' +
      '</div>';

    // CRITICAL FIX: Zero-blink DOM diff so heartbeats NEVER destroy buttons mid-tap!
    if (typeof window.kcSetHtmlIfChanged === "function") window.kcSetHtmlIfChanged(dock, footerHtml);
    else dock.innerHTML = footerHtml;

    if (ssState.openDrawer === "hands") updateSwarSabhaHandsListInPlace();
  }

  function renderSwarSabhaDrawer(forceRebuild) {
    var drawer = document.getElementById("ss24-drawer");
    if (!drawer) return;
    if (!ssState.openDrawer) {
      ssStopReadAutoScroll();
      drawer.classList.remove("open", "read-expanded");
      drawer.removeAttribute("data-drawer-mode");
      return;
    }
    drawer.classList.add("open");
    drawer.classList.toggle("read-expanded", ssState.openDrawer === "read" && !!ssState.readPadExpanded);
    var curMode = drawer.getAttribute("data-drawer-mode") || "";
    var me = ssGetMyIdentity();
    var canMod = ssCanModerateRoom(ssState.activeRoom, me);
    var canStepDown = (ssState.myRole === "speaker" || ssState.myRole === "cohost");

    if (ssState.openDrawer === "more") {
      drawer.setAttribute("data-drawer-mode", "more");
      var amHostOrAdmM = ssIsExactRoomCreator(ssState.activeRoom, me);
      var amEmergAdmM = !amHostOrAdmM && ssIsAppAdmin();
      var handsCntM = Object.keys(ssState.participants).filter(function(k) {
        var p = ssState.participants[k]; return p && p.handRaised;
      }).length;
      // [v183 CLEAN DEDUPED CONTROLS]: Audio Sync lives in ⚙️ सेटअप; Share lives in Title Bar; Minimize & Leave live in Top Header!
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">✨ मंच उपकरण एवं साहित्यिक नियंत्रण</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-bottom:10px;">' +
            (canMod ? '<button type="button" class="ss-ctrl-btn ' + (handsCntM > 0 ? 'active-gold' : '') + '" onclick="ssToggleDrawer(\'hands\')">✋ वाचन कतार (' + handsCntM + ')</button>' : '') +
            (canMod ? '<button type="button" class="ss-ctrl-btn" onclick="ssToggleDrawer(\'pin\')">📜 मंच काव्य-पट्ट</button>' : '') +
            '<button type="button" class="ss-ctrl-btn" onclick="ssToggleDrawer(\'sfx\')">🎭 महफ़िल साउंड</button>' +
            (canStepDown ? '<button type="button" class="ss-ctrl-btn" onclick="ssStepDownToListener()">🎧 श्रोता बनें</button>' : '') +
          '</div>' +
          ((amHostOrAdmM || amEmergAdmM)
            ? ('<div style="display:flex; gap:7px; flex-wrap:wrap; padding-top:8px; border-top:1px dashed rgba(247,220,139,0.28);">' +
                '<button type="button" class="ss-ctrl-btn" style="flex:1; background:#991B1B; border-color:#FCA5A5; color:#FFF;" onclick="ssConfirmEndSabhaDialog()">' + (amHostOrAdmM ? '⏹️ सभा समाप्त करें' : '⏹️ सभा समाप्त (एडमिन)') + '</button>' +
              '</div>')
            : '') +
          '<div style="font-size:11px; color:rgba(255,249,236,0.72); margin-top:8px; line-height:1.45;">ℹ️ स्वर-सभा केवल ऑडियो मंच है। YouTube / Facebook पर वीडियो लाइव जाने हेतु <strong>मंच → चौपाल स्टूडियो → 🔴 1-क्लिक लाइव</strong> उपयोग करें।</div>' +
        '</div>';
    } else if (ssState.openDrawer === "chat") {
      if (!forceRebuild && curMode === "chat" && document.getElementById("ss24-chat-list")) {
        updateSwarSabhaChatListInPlace();
        return;
      }
      drawer.setAttribute("data-drawer-mode", "chat");
      var _blkSs2 = (typeof window.kcGetBlockedAuthors === "function") ? window.kcGetBlockedAuthors() : [];
      var _visSs2 = ssState.chatMsgs.filter(function(m) { return !!m && (!_blkSs2.length || _blkSs2.indexOf(String(m.from || "").trim()) === -1); });
      var listHTML = _visSs2.length
        ? _visSs2.map(function(m) {
            return '<div class="ss-chat-msg" style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;"><span><strong style="color:#FCE49C;">' + ssEsc(m.from) + ':</strong> ' + ssEsc(m.text) + '</span><button type="button" style="background:none;border:none;color:#FCA5A5;font-size:11px;cursor:pointer;flex-shrink:0;padding:0 3px;" title="रिपोर्ट" onclick="if(typeof kcOpenUgcReportModal===\'function\')kcOpenUgcReportModal(\'swarsabha_chat\', kcSafeDec(\'' + kcSafeArg(m.id || '') + '\'), kcSafeDec(\'' + kcSafeArg((m.text || '').slice(0, 60)) + '\'), kcSafeDec(\'' + kcSafeArg(m.from || '') + '\'))">🚩</button></div>';
          }).join("")
        : '<div style="font-size:12px; color:rgba(255,249,236,0.7); padding:6px 0;">सभा-संवाद आरम्भ करें…</div>';
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">💬 सजीव सभा-संवाद (' + ssState.chatMsgs.length + ')</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div id="ss24-chat-list" style="max-height:175px; overflow-y:auto; margin-bottom:8px; padding-right:4px;">' + listHTML + '</div>' +
          '<div style="display:flex; gap:6px;">' +
            '<input id="ss-chat-input" type="text" placeholder="दाद या संदेश लिखें..." onkeydown="if(event.key===\'Enter\')ssSendChatMsg()" style="flex:1; padding:8px 11px; border-radius:11px; border:1.5px solid rgba(247,220,139,0.55); background:rgba(255,255,255,0.10); color:#FFF9EC; font-family:inherit; font-size:13px;" />' +
            '<button type="button" class="ss-ctrl-btn active-gold" style="padding:8px 14px;" onclick="ssSendChatMsg()">भेजें</button>' +
          '</div>' +
        '</div>';
      var cl = document.getElementById("ss24-chat-list");
      if (cl) cl.scrollTop = cl.scrollHeight;
    } else if (ssState.openDrawer === "hands") {
      drawer.setAttribute("data-drawer-mode", "hands");
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong id="ss24-hands-title" style="font-size:13.5px; color:#FCE49C;">✋ वाचन अनुमति कतार</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll"><div id="ss24-hands-list"></div></div>';
      updateSwarSabhaHandsListInPlace();
    } else if (ssState.openDrawer === "pin") {
      if (!forceRebuild && curMode === "pin") return;
      drawer.setAttribute("data-drawer-mode", "pin");
      var poems = (state && Array.isArray(state.poems)) ? state.poems : [];
      var curPinTxt = (ssState.activeRoom && ssState.activeRoom.pinnedText) ? ssState.activeRoom.pinnedText : "";
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">📜 मंच पर काव्य-पट्ट (' + poems.length + ' रचनाएँ)</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div style="display:flex; align-items:center; gap:6px; margin-bottom:6px;">' +
            '<input id="ss-pin-poem-search" type="search" placeholder="🔍 कविता का शीर्षक, कवि या विधा खोजें…" oninput="ssFilterPinPoemsInPlace(this.value)" style="flex:1; padding:8px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.55); background:rgba(0,0,0,0.42); color:#FFF9EC; font-family:inherit; font-size:12.5px;" />' +
            '<span id="ss-pin-poem-cnt" style="font-size:11px; font-weight:800; color:#FDE047; white-space:nowrap;">' + poems.length + '</span>' +
          '</div>' +
          '<select id="ss-pin-poem-select" onchange="ssOnPinPoemSelected(this.value)" style="width:100%; padding:8px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.55); background:#24080D; color:#FFF9EC; font-family:inherit; font-size:12.5px; margin-bottom:6px;">' +
            '<option value="">— ऐप की कोई कविता चुनें (' + poems.length + ') —</option>' +
            poems.map(function(p) { return '<option value="' + ssEsc(p.id) + '">' + ssEsc(p.title) + ' — ' + ssEsc(p.poet) + (p.genre ? (' (' + ssEsc(p.genre) + ')') : '') + '</option>'; }).join("") +
          '</select>' +
          '<div id="ss-pin-sel-info" style="font-size:11.5px; color:#86EFAC; font-weight:700; margin-bottom:6px;"></div>' +
          '<textarea id="ss-pin-custom-text" placeholder="या गोष्ठी का विषय / चुनिंदा पंक्तियाँ यहाँ लिखें..." style="width:100%; min-height:74px; padding:8px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.5); background:rgba(255,255,255,0.10); color:#FFF9EC; font-family:inherit; font-size:13px; margin-bottom:8px;">' + ssEsc(curPinTxt) + '</textarea>' +
          '<div style="display:flex; gap:7px; flex-wrap:wrap;">' +
            '<button type="button" class="ss-ctrl-btn active-gold" onclick="ssSavePinnedPoem()">📜 मंच पर पिन करें</button>' +
            '<button type="button" class="ss-ctrl-btn muted" onclick="ssClearPinnedPoem(); ssToggleDrawer(\'\')">🗑️ पट्ट हटाएँ</button>' +
          '</div>' +
        '</div>';
    } else if (ssState.openDrawer === "read") {
      if (!forceRebuild && curMode === "read") return;
      drawer.setAttribute("data-drawer-mode", "read");
      var filtP = ssGetFilteredReadPoems();
      var qR = String(ssState.myReadPoemSearch || "").trim();
      var hasPoemLoaded = !!String(ssState.myReadPoemText || "").trim();
      var isEditM = (ssState.myReadMode === "edit" || !hasPoemLoaded);
      var showPicker = !hasPoemLoaded || isEditM || !!ssState.readPickerOpen || !!qR || !!ssState.myReadOnlyMine;
      var fsPx = Number(ssState.myReadFontSize || 16);
      var spdShow = _ssReadLastSpeed || 0.5;
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13px; color:#FCE49C;">📖 काव्य-पठन पटल</strong>' +
          '<div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">' +
            (hasPoemLoaded ? '<button type="button" class="ss-hdr-pill ' + (showPicker && !isEditM ? 'gold' : '') + '" onclick="window.ssToggleReadPicker()">🔍 चुनें</button>' : '') +
            '<button type="button" class="ss-hdr-pill ' + (!isEditM ? 'gold' : '') + '" onclick="window.ssSetReadMode(\'read\')">📖 पढ़ें</button>' +
            '<button type="button" class="ss-hdr-pill ' + (isEditM ? 'gold' : '') + '" onclick="window.ssSetReadMode(\'edit\')">✏️ लिखें</button>' +
            (!isEditM ? '<button type="button" class="ss-hdr-pill ' + (ssState.readPadExpanded ? 'gold' : '') + '" onclick="window.ssToggleReadExpand()">' + (ssState.readPadExpanded ? '🗗 छोटा पटल' : '⛶ बड़ा पटल') + '</button>' : '') +
            '<button type="button" class="ss-hdr-pill" onclick="window.ssAdjustReadFont(-1.5)">अ−</button>' +
            '<button type="button" class="ss-hdr-pill" onclick="window.ssAdjustReadFont(1.5)">अ+</button>' +
            '<button type="button" class="ss-hdr-pill danger" onclick="ssToggleDrawer(\'\')">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          (showPicker
            ? ('<div style="display:flex; gap:5px; margin-bottom:6px; align-items:center;">' +
                '<input type="search" value="' + ssEsc(ssState.myReadPoemSearch || "") + '" placeholder="🔍 रचना या कवि खोजें..." oninput="window.ssFilterReadPoems(this.value)" style="flex:1; min-width:110px; padding:7px 10px; border-radius:10px; border:1px solid rgba(247,220,139,0.5); background:rgba(255,255,255,0.1); color:#FFF9EC; font-size:12.5px;" />' +
                '<button type="button" class="ss-hdr-pill ' + (ssState.myReadOnlyMine ? 'gold' : '') + '" onclick="window.ssToggleReadOnlyMine()">⭐ मेरी</button>' +
              '</div>' +
              '<div id="ss-read-hits-box">' + ssBuildReadHitsHtml(filtP, qR) + '</div>' +
              '<select id="ss-read-poem-sel" onchange="window.ssPickReadPoem(this.value)" style="width:100%; padding:7px 10px; border-radius:10px; border:1.5px solid rgba(247,220,139,0.55); background:#24080D; color:#FFF9EC; font-family:inherit; font-size:12.5px; margin-bottom:7px;">' +
                '<option value="">— ऐप से रचना चुनें (कुल ' + filtP.length + ') —</option>' +
                filtP.slice(0, 120).map(function(p) { return '<option value="' + ssEsc(p.id) + '"' + (ssState.myReadPoemId === p.id ? ' selected' : '') + '>' + ssEsc(p.title) + ' — ' + ssEsc(p.poet) + '</option>'; }).join("") +
              '</select>')
            : '') +
          (isEditM
            ? '<textarea id="ss-read-poem-pad" oninput="window.ssUpdateReadPad(this.value)" placeholder="यहाँ अपनी कोई भी कविता लिखें या कॉपी-पेस्ट करके ‘📖 पढ़ें’ दबाएँ..." style="width:100%; min-height:145px; max-height:220px; padding:10px 12px; border-radius:12px; border:1.5px solid rgba(247,220,139,0.6); background:rgba(16,4,8,0.78); color:#FFFDF7; font-family:\'Noto Serif Devanagari\',serif; font-size:' + fsPx + 'px; line-height:1.75; resize:vertical;">' + ssEsc(ssState.myReadPoemText || "") + '</textarea>'
            : '<div id="ss-read-view-box" ontouchstart="if(window.ssPauseReadScrollHold)window.ssPauseReadScrollHold(true)" ontouchend="if(window.ssPauseReadScrollHold)window.ssPauseReadScrollHold(false)" ontouchcancel="if(window.ssPauseReadScrollHold)window.ssPauseReadScrollHold(false)" onpointerdown="if(window.ssPauseReadScrollHold)window.ssPauseReadScrollHold(true)" onpointerup="if(window.ssPauseReadScrollHold)window.ssPauseReadScrollHold(false)" style="width:100%; min-height:' + (ssState.readPadExpanded ? '56dvh' : '185px') + '; max-height:' + (ssState.readPadExpanded ? '70dvh' : '34dvh') + '; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:12px 14px 54px; border-radius:12px; border:1.5px solid rgba(247,220,139,0.7); background:rgba(16,4,8,0.88); color:#FFFDF7; font-family:\'Noto Serif Devanagari\',serif; font-size:' + fsPx + 'px; line-height:1.85; white-space:pre-line; text-align:center;">' + ssEsc(ssState.myReadPoemText || "") + '</div>') +
          (!isEditM
            ? ('<div class="ss-tp-bar">' +
                '<button type="button" id="ss-read-scroll-btn" class="ss-ctrl-btn ' + (_ssReadRunning ? 'muted' : 'active-gold') + '" style="padding:6px 12px; font-size:12px;" onclick="window.ssToggleReadAutoScroll()">' + (_ssReadRunning ? '⏹️ रोकें' : '▶️ चलाएँ') + '</button>' +
                '<button type="button" class="ss-hdr-pill" onclick="window.ssStepReadSpeed(-1)">🐢 −</button>' +
                '<span id="ss-read-spd-lbl" style="font-size:12px; font-weight:800; color:#FEF08A; min-width:34px; text-align:center;">' + spdShow + 'x</span>' +
                '<button type="button" class="ss-hdr-pill" onclick="window.ssStepReadSpeed(1)">⚡ +</button>' +
                '<button type="button" class="ss-hdr-pill" onclick="window.ssResetReadScroll()">↺ ऊपर</button>' +
                (canMod ? '<button type="button" class="ss-hdr-pill" style="border-color:#86EFAC; margin-left:auto;" onclick="window.ssPinReadPadToStage()">📜 मंच पट्ट</button>' : '') +
              '</div>')
            : '') +
          '<div style="display:flex; gap:6px; margin-top:7px; flex-wrap:wrap;">' +
            '<button type="button" class="ss-hdr-pill gold" onclick="window.ssPasteReadPad()">📋 पेस्ट करें</button>' +
            '<button type="button" class="ss-hdr-pill" onclick="window.ssCopyReadPad()">📋 कॉपी</button>' +
            '<button type="button" class="ss-hdr-pill danger" onclick="window.ssClearReadPad()">🗑️ साफ़</button>' +
          '</div>' +
        '</div>';
    } else if (ssState.openDrawer === "sfx") {
      if (!forceRebuild && curMode === "sfx") return;
      drawer.setAttribute("data-drawer-mode", "sfx");
      if (typeof window.kcSyncOfficialStudioMusicNow === "function") window.kcSyncOfficialStudioMusicNow(false);
      var sfxBtns = SS_REAL_SFX_LIST.map(function(s) {
        var hasCloud = !!_ssRemoteSfxUrls[s.id];
        var hasLoc = hasCloud || !!_ssLocalSfxUrls[s.id];
        return '<div style="display:inline-flex; align-items:center; gap:3px;">' +
          '<button type="button" class="ss-ctrl-btn active-gold" onclick="ssSendRealSfx(\'' + s.id + '\')">' + s.emoji + ' ' + ssEsc(s.label) + (hasCloud ? ' ☁️✓' : (hasLoc ? ' ✓' : '')) + '</button>' +
          '<label class="ss-hdr-pill" title="फ़ोन से असली क्लिप चुनें" style="cursor:pointer; padding:6px 8px;">📁<input type="file" accept="audio/*" style="display:none;" onchange="ssUploadRealSfxClip(\'' + s.id + '\', this)" /></label>' +
        '</div>';
      }).join("");
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13.5px; color:#FCE49C;">🎭 महफ़िल साउंड इफ़ेक्ट्स</strong>' +
          '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕ बंद</button>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;">' + sfxBtns + '</div>' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:11.5px; color:rgba(255,249,236,0.8);">' +
            '<span>केवल असली रिकॉर्डेड ऑडियो</span>' +
            '<button type="button" class="ss-hdr-pill" onclick="ssToggleReactionSfx(); renderSwarSabhaDrawer(true);">' + (ssState.sfxEnabled ? "🔊 साउंड: ON" : "🔇 साउंड: OFF") + '</button>' +
          '</div>' +
        '</div>';
    } else if (ssState.openDrawer === "music") {
      if (!forceRebuild && curMode === "music") return;
      drawer.setAttribute("data-drawer-mode", "music");
      if (typeof window.kcSyncOfficialStudioMusicNow === "function") window.kcSyncOfficialStudioMusicNow(false);
      var realTracks = (typeof window.kcGetAllRealMusicTracks === "function") ? window.kcGetAllRealMusicTracks() : [];
      var activeId = (typeof window.kcGetActiveRealMusicId === "function") ? window.kcGetActiveRealMusicId() : "";
      var curVol = (window.chaupalStudioState && Number(window.chaupalStudioState.musicVolume)) || 0.18;
      var volPct = Math.round(curVol * 100);
      var amSpkDr = (ssState.myRole === "host" || ssState.myRole === "cohost" || ssState.myRole === "speaker");
      var rmDr = ssState.activeRoom && ssState.activeRoom.roomMusic;
      var sharedActiveId = (rmDr && rmDr.playing && rmDr.trackId) ? rmDr.trackId : activeId;
      var trackBtns = realTracks.length
        ? realTracks.map(function(tr) {
            var isP = !!(sharedActiveId && sharedActiveId === tr.id);
            return '<button type="button" class="ss-ctrl-btn ' + (isP ? 'muted' : 'active-gold') + '" onclick="ssToggleRealMusic(kcSafeDec(\'' + kcSafeArg(tr.id) + '\'))">' + (isP ? '⏹️ ' : '▶️ ') + ssEsc(String(tr.name || 'धुन').slice(0, 38)) + '</button>';
          }).join("")
        : '<div style="font-size:12px; color:rgba(255,249,236,0.82); margin-bottom:6px;">असली बाँसुरी, सितार या MP3 धुन चुनें:</div>';
      drawer.innerHTML =
        '<div class="ss-drawer-head">' +
          '<strong style="font-size:13px; color:#FCE49C;">🎵 साझा सभा संगीत (सबको सुनाई व रिकॉर्ड होगा)</strong>' +
          '<div style="display:flex; gap:5px; align-items:center;">' +
            (sharedActiveId && amSpkDr ? '<button type="button" class="ss-hdr-pill danger" onclick="ssStopRealMusic()">⏹️ बंद करें</button>' : '') +
            '<button type="button" class="ss-hdr-pill" onclick="ssToggleDrawer(\'\')">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="ss-drawer-scroll">' +
          (amSpkDr
            ? ('<div style="font-size:11px; color:#86EFAC; margin-bottom:7px;">✨ कोई भी धुन चलाएँ — सभी जुड़ने वाले श्रोताओं को सुनाई देगी, काव्यपाठ के समय स्वतः धीमी होगी और रिकॉर्डिंग में भी सेव होगी।</div>' +
               '<div style="display:flex; gap:7px; flex-wrap:wrap; margin-bottom:9px;">' +
                 trackBtns +
                 '<label class="ss-ctrl-btn" style="cursor:pointer; display:inline-flex; align-items:center;">📁 फ़ोन से MP3 चुनें<input type="file" accept="audio/*" style="display:none;" onchange="if(typeof kcs16LoadCustomMusic===\'function\'){kcs16LoadCustomMusic(this);setTimeout(function(){window.renderSwarSabhaDrawer(true);},450);}" /></label>' +
               '</div>')
            : ('<div style="font-size:12px; color:#FEF08A; margin-bottom:8px;">' + (rmDr && rmDr.playing ? ('🎵 अभी सभा में बज रहा है: <strong>' + ssEsc(rmDr.trackName || "महफ़िल धुन") + '</strong>') : 'अभी सभा में कोई बैकग्राउंड संगीत नहीं बज रहा है (सूत्रधार या वाचक चला सकते हैं)।') + '</div>' +
               '<button type="button" class="ss-ctrl-btn ' + (ssState.localMusicMuted ? 'muted' : 'active-gold') + '" style="margin-bottom:8px;" onclick="ssToggleLocalMusicMute()">' + (ssState.localMusicMuted ? '🔊 मेरे फ़ोन पर संगीत चालू करें' : '🔇 केवल मेरे फ़ोन पर संगीत बंद करें') + '</button>')) +
          '<div style="display:flex; align-items:center; gap:9px; font-size:12px; color:#FCE49C;">' +
            '<span>🔊 धुन वॉल्यूम (<span id="ss-mus-vol-pct">' + volPct + '%</span>):</span>' +
            '<input type="range" min="0.04" max="0.60" step="0.02" value="' + curVol.toFixed(2) + '" oninput="ssSetRoomMusicVolume(this.value)" style="flex:1;" />' +
          '</div>' +
        '</div>';
    }
  }
  window.renderSwarSabhaRoom = renderSwarSabhaRoom;
  window.renderSwarSabhaLobby = renderSwarSabhaLobby;
  window.renderSwarSabhaDrawer = renderSwarSabhaDrawer;
  window.renderSwarSabhaFooter = renderSwarSabhaFooter;

  document.addEventListener("click", function(ev) {
    if (!ssState.activeRoomId || (!ssState.audioUnlockNeeded && !window.__kcRoomMusicNeedsUnlock)) return;
    var tg = ev && ev.target ? (ev.target.tagName || "").toUpperCase() : "";
    if (tg === "SELECT" || tg === "OPTION" || tg === "INPUT" || tg === "TEXTAREA" || tg === "LABEL") return;
    window.ssUnlockAllRemoteAudio();
  }, { passive: true });

  setTimeout(function() {
    ensureSwarSabhaDOM();
    initSwarSabhaRoomsSync();
  }, 550);
