(function () {
  var items = document.querySelectorAll('.has-dropdown');
  if (!items.length) return;

  function setOpen(item, open) {
    var toggle = item.querySelector('.dropdown-toggle');
    toggle.setAttribute('aria-expanded', String(open));
  }

  function closeAll(except) {
    items.forEach(function (item) {
      if (item !== except) setOpen(item, false);
    });
  }

  items.forEach(function (item) {
    var toggle = item.querySelector('.dropdown-toggle');
    setOpen(item, false); // alapból mindig csukva indul
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      closeAll(item);
      setOpen(item, open);
    });

    // Tab-bal kilépve a lenyíló a fókusszal együtt záródik
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) setOpen(item, false);
    });

    item.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
      e.stopPropagation();
      setOpen(item, false);
      toggle.focus();
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) closeAll();
  });

  // A mobil menü bezárásakor a lenyíló is csukódjon
  var nav = document.getElementById('site-nav');
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('.dropdown a')) closeAll();
    });
  }

  var burger = document.querySelector('.nav-toggle');
  if (burger) {
    burger.addEventListener('click', function () {
      if (burger.getAttribute('aria-expanded') !== 'true') closeAll();
    });
  }
})();
