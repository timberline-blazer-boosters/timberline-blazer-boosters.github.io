(function () {
  var listEl = document.getElementById("gallery-group-albums");
  if (!listEl || !window.GalleryData) return;

  var data = window.GalleryData.load();
  var groupId = new URLSearchParams(window.location.search).get("id");
  var found = window.GalleryData.findGroupContext(data, groupId);
  var indexUrl = listEl.getAttribute("data-gallery-index") || "/gallery/";
  var groupUrl = listEl.getAttribute("data-group-url") || "/gallery/group/";
  var albumUrl = listEl.getAttribute("data-album-url") || "/gallery/album/";

  if (!found) {
    listEl.innerHTML = 'That gallery was not found. <a href="' + indexUrl + '">All galleries</a>.';
    return;
  }

  var group = found.group;
  var titleEl = document.querySelector(".post-title");
  if (titleEl) titleEl.textContent = group.title;
  document.title = group.title;

  var backEl = document.getElementById("gallery-group-back");
  if (backEl && found.parent) {
    backEl.innerHTML =
      '<a href="' +
      indexUrl +
      '">All galleries</a> · <a href="' +
      groupUrl +
      "?id=" +
      encodeURIComponent(found.parent.slug) +
      '">' +
      found.parent.title +
      "</a>";
  }

  function addButtons(items, hrefFor) {
    for (var i = 0; i < items.length; i += 1) {
      var link = document.createElement("a");
      link.className = "outline-button";
      link.href = hrefFor(items[i]);
      link.textContent = items[i].title;
      listEl.appendChild(link);
    }
  }

  var nested = window.GalleryData.childGroups(group);
  var albums = window.GalleryData.albumsIn(group);
  if (!nested.length && !albums.length) {
    listEl.textContent = "No albums in this group yet.";
    return;
  }

  listEl.innerHTML = "";
  addButtons(nested, function (item) {
    return groupUrl + "?id=" + encodeURIComponent(item.slug);
  });
  addButtons(albums, function (item) {
    return albumUrl + "?id=" + encodeURIComponent(item.slug);
  });
})();
