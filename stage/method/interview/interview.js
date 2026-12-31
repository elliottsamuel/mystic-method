/* The Mystic Method · the interview as a back-and-forth (design exploration, not live).

   Words: Mystic’s answers (a) are his own words from framework/mystic-method/2026-12-31-rebrand-notes.md
   (“Story, raw material” and the “How much did you make?” note), trimmed and ordered, nothing invented.
   DRAFT: Mystica’s lines (opening, the questions in choices, outro) are drafts for Mystic to change.
   Tone (Mystic: “carry on with that kind of ethos”): playful, warm banter between friends. Mystica is curious, a bit cheeky
   and knows she’s an AI who lives outside the money dimension; Mystic is relaxed and funny. Short lines, no meta framing.
   Interview rule: every deeper question sits beside a lighter, move-along option.

   Analytics (track.js, cookieless PostHog; nothing personal is ever sent; nothing is sent on localhost;
   add ?debug_tracking to see events in the console). utm_source, utm_medium and utm_campaign ride along on every event.
     interview_view       the page opened
     interview_step       an exchange was shown: {step_index, step_id, chapter, depth = exchanges so far}
     interview_choice     a question was tapped: {from_step, choice_label, choice_kind: forward | deep}
     interview_back       Back was tapped to undo the last exchange
     interview_chapter    a chapter was reached for the first time: {chapter}
     interview_complete   the reader reached the end of the story path
     interview_cta_click  an end choice was tapped: {target: course | mlam | start_over}
     interview_exit       the reader left or hid the page (sent once, only if the interview was seen): {last_step, depth, seconds}
     interview_open_full  embedded only: “Open full screen” was tapped: {last_step, depth}
   Embedded in the preview page, every event also carries embedded: true, and interview_view fires when the panel
   first scrolls into view (that is also when the opening starts). */
(function () {
  "use strict";

  // Opening exchange, in Mystic’s own words (31 December 2026), relevant to the day.
  var HELLO = "Hey, Mystic, how are you doing today?";
  var SHARE = "That’s awesome! Do you want to share anything about your story, for the fine folks meeting you for the first time?";
  var SURE = "Sure, what do you want to know?";
  function howAreYou() {
    var d = new Date(), y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    if (y < 2027) return "I’m great. I’m turning 50 tomorrow on New Year’s Day. I’m so excited.";
    // DRAFT for Mystic to confirm: the two later variants below.
    if (y === 2027 && m === 0 && day === 1) return "I’m great. I’m turning 50 today, on New Year’s Day. I’m so excited.";
    return "I’m great. I just turned 50 on New Year’s Day.";
  }

  var ART_A = "I graduated art school in ’99 planning to be an artist, and everyone told me artists can’t make money. I felt dejected. But I refused to do something with no art in it.";

  var NODES = {
    start: {
      choices: [
        ["Well, first of all, what’s the Mystic Method?", "method"],
        ["Tell me your story!", "art"]
      ]
    },
    // method and origin: Mystic’s own words for both of them (31 December 2026).
    method: {
      a: "Oh, right, that’s why we’re here. The Mystic Method is a method for helping you learn how to use your creativity to make money.",
      then: [["mystica", "That sounds amazing."], ["mystic", "Yeah, it is pretty amazing."],
        ["mystica", "Okay, I’ll tell everyone how to learn it at the end. First, the good stuff."]],
      choices: [["How did you come up with that?", "origin"], ["When did you first get paid for it?", "calls"]]
    },
    origin: {
      a: "Well, it’s kind of a long story.",
      then: [
        ["mystica", "Cool, I love long stories."],
        ["mystica", "When was the first time you used your creativity to make money?"],
        ["mystic", "Well, the important thing to know is that all of us use our creativity to make money all the time. But we often don’t think of it that way. If you look back through your own life, you’ll realize that basically every time you’ve ever made money, in one way or another, you’ve been using your creativity to do it."],
        ["mystica", "Well, I’ve never actually made money. Money doesn’t exist in my dimension."],
        ["mystic", "Oh yeah, I forgot. Sorry. So anyway, I graduated from art school in ’99."],
        ["chapter", "Art school, ’99"],
        ["mystica", "An artist! I knew it."],
        ["mystic", "Yeah. Everyone told me artists can’t make money. I felt dejected. But I refused to do something with no art in it."]
      ],
      choices: [["So, starving artist?", "design"], ["When did you get a real job?", "dotcom"]]
    },
    art: {
      chapter: "Art school, ’99",
      a: ART_A,
      choices: [["So, starving artist?", "design"], ["When did you get a real job?", "dotcom"]]
    },
    design: {
      chapter: "Graphic design",
      a: "I found graphic design. “I can use my creativity to make money.” So I learned Photoshop.",
      choices: [["Who hired you, though?", "calls"], ["Then what?", "dotcom"]]
    },
    calls: {
      chapter: "The yellow pages",
      a: "It was the dawn of the web. I went through the yellow pages calling local businesses: “Hi, do you by any chance need a logo? New ads? A website?” A handful of calls and someone would say yes. I’d drive over, have a great conversation, and design it.",
      choices: [["How much did you make?", "money"], ["Then what?", "dotcom"]]
    },
    money: {
      chapter: "The yellow pages",
      a: "Not much money. $100 to $300 for a logo, an ad or a website. I didn’t know how to build websites yet, so I took those jobs to learn. I was getting paid to learn how to create websites. And I loved it: being creative, working with different people.",
      choices: [["Then a real job, right?", "dotcom"], ["Wait, you had an agent?", "agent"]]
    },
    dotcom: {
      chapter: "The dot-com",
      a: "My first real design job was at a dot-com. Then the bubble burst, and everyone was let go.",
      choices: [["Ouch. Then what?", "agent"], ["What were you charging back then?", "money"]]
    },
    agent: {
      chapter: "The agent",
      a: "I rode along with a coworker to his creative agency and met the agent. I asked her, “Could you be an agent for me?” She said yes, and connected me with a colleague in Orange County. That led to work on websites for real companies.",
      choices: [["Where’d that lead?", "next"], ["Start over?", "restart"]]
    },
    next: {
      chapter: "Learn it yourself",
      then: [
        ["mystica", "Okay, I’m hooked. And there’s more: Young & Rubicam, Southeast Asia, the Himalayas."],
        ["mystica", "Here’s the fun part, though. Everything Mystic figured out along the way is in the Mystic Method: a self-guided course, 5 lessons, in video, text and audio. You can pre‑order it now."],
        ["mystica", "And if you’d rather learn it live with him, his 5-week program, Market Like a Mystic, is built on the Mystic Method. The founding group starts January 11."]
      ],
      choices: [
        ["Pre-order the course", "cta", "../index.html#offer", "course"],
        ["See Market Like a Mystic", "cta", "https://marketlikeamystic.com/?utm_source=mysticmethod&utm_medium=interview&utm_campaign=mm-preview", "mlam"],
        ["Start over", "restart", null, "start_over"]
      ]
    }
  };

  /* analytics: see the list at the top. mmTrack comes from track.js. */
  var DEEP = { method: 1, money: 1 };   // choices that dig into the moment; the rest move the story forward
  function chapterOf(node) {
    if (node.chapter) return node.chapter;
    var c = (node.then || []).filter(function (l) { return l[0] === "chapter"; })[0];
    return c ? c[1] : null;
  }

  // no widows: tie the last two words of a line together
  function keep(t) { return t.replace(/ (\S+)$/, "\u00a0$1"); }

  // a gentle reading pace: longer lines stay a little longer before the next one
  function readMs(text) { return Math.max(900, Math.min(2600, 420 + text.length * 26)); }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Build the interview inside `root` (an element with class "mmi").
     opts.base      path to this folder from the page (e.g. "interview/"), for the pictures
     opts.embedded  true when it sits inside the preview page as a panel
     opts.fullHref  link for “Open full screen” (embedded only)
     opts.exitHref  where Back goes from the very first screen (full-screen page only)
     The opening starts at once on the full-screen page, and only when the panel scrolls into view when embedded. */
  function mount(root, opts) {
    opts = opts || {};
    var base = opts.base || "", embedded = !!opts.embedded;
    root.classList.add("mmi");
    if (embedded) root.classList.add("embedded");
    root.innerHTML =
      '<div class="mmi-room" aria-hidden="true"></div>' +
      '<header class="top"><button type="button" class="back" data-back>← Back</button>' +
      (embedded ? '<a class="full" href="' + (opts.fullHref || base + "index.html") + '" data-full>Open full screen</a>' : '<span class="tag" role="note">Preview · not live</span>') +
      '</header>' +
      '<div class="scroll" data-scroll><ol class="chat" data-chat aria-live="polite" aria-label="Mystica interviews Mystic"></ol></div>' +
      '<div class="dock"><div class="cast">' +
      ["mystica", "mystic"].map(function (w) {
        var name = w === "mystica" ? "Mystica" : "Mystic";
        return '<figure class="av ' + w + '"><div class="glow" aria-hidden="true"></div><div class="art">' +
          '<img class="idle" src="' + base + 'img/' + w + '-idle.webp" alt="' + name + '" width="640" height="640">' +
          '<img class="talk" src="' + base + 'img/' + w + '-talk.webp" alt="" width="640" height="640"></div>' +
          '<figcaption>' + name + ' <small>' + (w === "mystica" ? "asks" : "answers") + '</small></figcaption></figure>';
      }).join("") +
      '</div><div class="ask" data-ask aria-label="Questions for Mystica to ask"><div class="choices" data-choices></div></div></div>';

    var $ = function (s) { return root.querySelector(s); };
    var chat = $("[data-chat]"), scroller = $("[data-scroll]"), choicesEl = $("[data-choices]"), ask = $("[data-ask]"), backEl = $("[data-back]");
    var hist = [];      // stack of {node, els, chapter} for Back
    var cur = "start", lastChapter = null, busy = false, timers = [], started = false;
    var chaptersSeen = {}, opened = Date.now(), viewed = false, exited = false;

    function T(name, props) {
      props = props || {};
      if (embedded) props.embedded = true;
      if (window.mmTrack) window.mmTrack(name, props);
    }
    function exit() {
      if (exited || !viewed) return;
      exited = true;
      T("interview_exit", { last_step: cur, depth: hist.length, seconds: Math.round((Date.now() - opened) / 1000) });
    }

    function later(fn, ms) { timers.push(setTimeout(fn, reduce ? 0 : ms)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    function speaking(who) {
      root.classList.toggle("speak-mystica", who === "mystica");
      root.classList.toggle("speak-mystic", who === "mystic");
    }

    // scrolls only the chat inside the panel, never the page
    function scrollDown() {
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    }

    function add(el, list) {
      chat.appendChild(el);
      if (list) list.push(el);
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("in"); }); });
      scrollDown();
      return el;
    }

    function bubble(who, text, extra) {
      var li = document.createElement("li");
      li.className = "msg " + who;
      var name = document.createElement("span");
      name.className = "name";
      name.textContent = who === "mystica" ? "Mystica" : "Mystic";
      var p = document.createElement("p");
      p.textContent = keep(text);
      li.appendChild(name);
      li.appendChild(p);
      if (extra) {
        var m = document.createElement("p");
        m.className = "more";
        m.textContent = keep(extra);
        li.appendChild(m);
      }
      return li;
    }

    function chapterMark(text) {
      var li = document.createElement("li");
      li.className = "chapter";
      li.innerHTML = "<span></span>";
      li.firstChild.textContent = text;
      return li;
    }

    function typing() {
      var li = document.createElement("li");
      li.className = "msg mystic typing";
      li.setAttribute("aria-label", "Mystic is answering");
      li.innerHTML = "<span class=\"dots\"><i></i><i></i><i></i></span>";
      return li;
    }

    function setBack() {
      if (embedded) {
        backEl.textContent = "← Back";
        backEl.classList.toggle("gone", !hist.length);
        backEl.tabIndex = hist.length ? 0 : -1;
      } else {
        backEl.textContent = hist.length ? "← Back" : "← Back to the page";
      }
    }

    function showChoices(id) {
      choicesEl.innerHTML = "";
      NODES[id].choices.forEach(function (c, i) {
        var b;
        if (c[2]) {
          b = document.createElement("a");
          b.href = /^https?:/.test(c[2]) ? c[2] : (embedded ? c[2].replace("../index.html", "") : c[2]);
          if (/^https?:/.test(c[2])) { b.target = "_blank"; b.rel = "noopener"; }
          b.addEventListener("click", function () { T("interview_cta_click", { target: c[3] }); });
        } else {
          b = document.createElement("button");
          b.type = "button";
          b.addEventListener("click", function () {
            if (c[1] === "restart") T("interview_cta_click", { target: "start_over" });
            else T("interview_choice", { from_step: cur, choice_label: c[0], choice_kind: DEEP[c[1]] ? "deep" : "forward" });
            pick(c[0], c[1]);
          });
        }
        b.className = "choice" + (i === 0 ? " first" : "") + (c[1] === "restart" && id === "next" ? " quiet" : "");
        b.style.setProperty("--i", i);
        b.textContent = keep(c[0]);
        choicesEl.appendChild(b);
      });
      requestAnimationFrame(function () { requestAnimationFrame(function () { ask.classList.add("open"); }); });
      setBack();
    }

    function hideChoices() { ask.classList.remove("open"); }

    function pick(text, to) {
      if (busy) return;
      if (to === "restart") { restart(); return; }
      busy = true;
      hideChoices();
      var node = NODES[to], els = [];
      hist.push({ node: cur, els: els, chapter: lastChapter });
      cur = to;
      setBack();
      if (node.chapter && node.chapter !== lastChapter) { add(chapterMark(node.chapter), els); lastChapter = node.chapter; }
      var ch = chapterOf(node);
      T("interview_step", { step_index: hist.length, step_id: to, chapter: ch || lastChapter, depth: hist.length });
      if (ch && !chaptersSeen[ch]) { chaptersSeen[ch] = 1; T("interview_chapter", { chapter: ch }); }
      if (to === "next") T("interview_complete");
      var steps = [["mystica", text]];
      if (node.a) steps.push(["mystic", node.a]);
      (node.then || []).forEach(function (l) {
        if (l[0] === "chapter") lastChapter = l[1];
        steps.push(l);
      });
      if (node.outro) steps.push(["mystica", node.outro, node.more]);
      play(steps, els, function () { showChoices(to); busy = false; });
    }

    // play lines in turn: Mystica’s appear, Mystic’s come after a short “typing” beat
    function play(steps, els, done) {
      var t = 0;
      steps.forEach(function (l) {
        if (l[0] === "chapter") {
          later(function () { add(chapterMark(l[1]), els); }, t);
          t += 350;
        } else if (l[0] === "mystica") {
          later(function () { speaking("mystica"); add(bubble("mystica", l[1], l[2]), els); }, t);
          t += readMs(l[1]);
        } else {
          var dots;
          later(function () { speaking("mystic"); dots = add(typing(), null); }, t);
          later(function () { if (dots) dots.remove(); add(bubble("mystic", l[1]), els); }, t + 750);
          t += 750 + readMs(l[1]);
        }
      });
      later(function () { speaking(null); done(); }, t);
    }

    function back() {
      T("interview_back");
      if (!hist.length) { if (!embedded) window.location.href = opts.exitHref || "../index.html"; return; }
      clearTimers();
      chat.querySelectorAll(".typing").forEach(function (t) { t.remove(); });
      var h = hist.pop();
      h.els.forEach(function (el) { el.classList.remove("in"); el.classList.add("out"); });
      later(function () { h.els.forEach(function (el) { el.remove(); }); scrollDown(); }, 320);
      cur = h.node; lastChapter = h.chapter; busy = false;
      speaking(null);
      hideChoices();
      setBack();
      later(function () { showChoices(cur); }, 200);
    }

    function restart() {
      clearTimers();
      while (hist.length) hist.pop().els.forEach(function (el) { el.remove(); });
      cur = "start"; lastChapter = null; busy = false;
      speaking(null);
      scroller.scrollTo({ top: 0 });
      showChoices("start");
    }

    function start() {
      if (started) return;
      started = true;
      viewed = true;
      opened = Date.now();
      T("interview_view");
      // the opening exchange plays by itself, then the first questions appear under Mystica
      play([["mystica", HELLO], ["mystic", howAreYou()], ["mystica", SHARE], ["mystic", SURE]], null, function () {
        T("interview_step", { step_index: 0, step_id: "opener", chapter: null, depth: 0 });
        showChoices("start");
      });
    }

    backEl.addEventListener("click", back);
    var full = $("[data-full]");
    if (full) full.addEventListener("click", function () { T("interview_open_full", { last_step: cur, depth: hist.length }); });
    setBack();
    // keep the newest line in view when the chat area changes size (e.g. when the pills appear)
    if (window.ResizeObserver) new ResizeObserver(function () { scroller.scrollTop = scroller.scrollHeight; }).observe(scroller);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") exit(); });
    window.addEventListener("pagehide", exit);

    if (embedded && window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
      }, { threshold: 0.35 });
      io.observe(root);
    } else {
      start();
    }
  }

  window.Interview = { mount: mount, nodes: NODES };
})();
