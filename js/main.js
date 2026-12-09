/* Design-stage behaviour only: menu, add/remove song rows, list search.
   Nothing here saves data. Saving is added later with Firebase. */
(function () {
  "use strict";

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      links.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".nav-pill")) setOpen(false);
    });
  }

  /* ---- Add line-up form ---- */
  var form = document.getElementById("lineup-form");
  if (form) {
    var container = document.getElementById("song-fields-list");
    var template = document.getElementById("song-template");
    var addBtn = document.getElementById("add-song");
    var status = document.getElementById("form-status");
    var MAX_SONGS = 10;

    var renumber = function () {
      var rows = container.querySelectorAll(".song-fields");
      rows.forEach(function (row, i) {
        var n = i + 1;
        row.querySelector("legend").textContent = "Song " + n;
        row.querySelectorAll("[data-field]").forEach(function (input) {
          var id = "song-" + input.getAttribute("data-field") + "-" + n;
          input.id = id;
          var label = input.closest(".field").querySelector("label");
          label.setAttribute("for", id);
        });
        var remove = row.querySelector(".remove-song");
        remove.hidden = rows.length === 1;
        remove.setAttribute("aria-label", "Remove song " + n);
      });
      addBtn.disabled = rows.length >= MAX_SONGS;
    };

    var addRow = function () {
      var rows = container.querySelectorAll(".song-fields");
      if (rows.length >= MAX_SONGS) return null;
      var fragment = template.content.cloneNode(true);
      container.appendChild(fragment);
      renumber();
      return container.lastElementChild;
    };

    addBtn.addEventListener("click", function () {
      var row = addRow();
      if (row) row.querySelector("input").focus();
    });

    container.addEventListener("click", function (e) {
      var btn = e.target.closest(".remove-song");
      if (!btn) return;
      var rows = container.querySelectorAll(".song-fields");
      if (rows.length === 1) return;
      var row = btn.closest(".song-fields");
      row.remove();
      renumber();
      container.querySelector(".song-fields:last-child input").focus();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      status.hidden = false;
      status.textContent =
        "Preview only: this line-up was not saved yet. Saving will work once the database is connected.";
    });

    form.addEventListener("reset", function () {
      status.hidden = true;
      window.setTimeout(function () {
        while (container.querySelectorAll(".song-fields").length > 1) {
          container.lastElementChild.remove();
        }
        renumber();
      }, 0);
    });

    addRow();
  }

  /* ---- Search filter for song and hymn lists ---- */
  var search = document.getElementById("list-search");
  if (search) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".index-item"));
    var empty = document.getElementById("empty-state");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (item) {
        var match = item.textContent.toLowerCase().indexOf(q) !== -1;
        item.hidden = !match;
        if (match) shown += 1;
      });
      empty.hidden = shown !== 0;
    });
  }
})();
