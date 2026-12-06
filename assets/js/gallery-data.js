window.GalleryData = {
  load: function () {
    if (window.GALLERY_ALBUMS) return window.GALLERY_ALBUMS;
    var dataEl = document.getElementById("gallery-albums-data");
    if (!dataEl) return null;
    try {
      return JSON.parse(dataEl.textContent);
    } catch (error) {
      return null;
    }
  },

  isPublished: function (item) {
    return item && item.published !== false;
  },

  groups: function (data) {
    var groups = (data && data.groups) || [];
    var visible = [];
    for (var i = 0; i < groups.length; i += 1) {
      if (this.isPublished(groups[i])) visible.push(groups[i]);
    }
    return visible;
  },

  childGroups: function (group) {
    var groups = (group && group.groups) || [];
    var visible = [];
    for (var i = 0; i < groups.length; i += 1) {
      if (this.isPublished(groups[i])) visible.push(groups[i]);
    }
    return visible;
  },

  albumsIn: function (group) {
    var albums = (group && group.albums) || [];
    var visible = [];
    for (var i = 0; i < albums.length; i += 1) {
      if (this.isPublished(albums[i])) visible.push(albums[i]);
    }
    return visible;
  },

  findGroupContext: function (data, slug) {
    var groups = this.groups(data);
    var i;
    var children;
    var j;
    for (i = 0; i < groups.length; i += 1) {
      if (groups[i].slug === slug) {
        return { group: groups[i], parent: null };
      }
      children = this.childGroups(groups[i]);
      for (j = 0; j < children.length; j += 1) {
        if (children[j].slug === slug) {
          return { group: children[j], parent: groups[i] };
        }
      }
    }
    return null;
  },

  findGroup: function (data, slug) {
    var found = this.findGroupContext(data, slug);
    return found ? found.group : null;
  },

  findAlbum: function (data, slug) {
    var groups = this.groups(data);
    var g;
    var children;
    var c;
    var found;

    function matchIn(group, parent) {
      var albums = this.albumsIn(group);
      var i;
      for (i = 0; i < albums.length; i += 1) {
        if (albums[i].slug === slug || albums[i].token === slug) {
          return { album: albums[i], group: group, parent: parent || null };
        }
      }
      return null;
    }

    for (g = 0; g < groups.length; g += 1) {
      found = matchIn.call(this, groups[g], null);
      if (found) return found;
      children = this.childGroups(groups[g]);
      for (c = 0; c < children.length; c += 1) {
        found = matchIn.call(this, children[c], groups[g]);
        if (found) return found;
      }
    }

    var categories = (data && data.categories) || [];
    for (c = 0; c < categories.length; c += 1) {
      if (!this.isPublished(categories[c])) continue;
      found = matchIn.call(this, categories[c], null);
      if (found) {
        found.category = true;
        return found;
      }
    }

    var flat = (data && data.albums) || [];
    var i;
    for (i = 0; i < flat.length; i += 1) {
      if (this.isPublished(flat[i]) && (flat[i].slug === slug || flat[i].token === slug)) {
        return { album: flat[i], group: null, parent: null };
      }
    }

    return null;
  }
};
