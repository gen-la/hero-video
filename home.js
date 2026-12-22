/* Startsidans effekter – från nordsite-modern.html */
(function(){
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if(!revealEls.length) return;

  if(!('IntersectionObserver' in window)){
    revealEls.forEach(function(el){ el.classList.add('in'); });
    return;
  }

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(function(el){ io.observe(el); });
})();


(function(){
  var wrappers = Array.prototype.slice.call(document.querySelectorAll('.pkg-wrapper'));
  if(!wrappers.length) return;

  wrappers.forEach(function(wrapper){
    var items = Array.prototype.slice.call(wrapper.querySelectorAll('.pkg-item'));

    items.forEach(function(item, i){
      item.addEventListener('mouseenter', function(){
        wrapper.setAttribute('data-active', String(i + 1));
        items.forEach(function(el){ el.classList.remove('active'); });
        item.classList.add('active');
      });
      item.addEventListener('focus', function(){
        wrapper.setAttribute('data-active', String(i + 1));
        items.forEach(function(el){ el.classList.remove('active'); });
        item.classList.add('active');
      });
    });

    wrapper.addEventListener('mouseleave', function(){
      wrapper.removeAttribute('data-active');
      items.forEach(function(el){ el.classList.remove('active'); });
    });
  });
})();


(function(){
  var wrap = document.getElementById('svc-cards');
  if(!wrap) return;

  wrap.onmousemove = function(e){
    var cards = wrap.getElementsByClassName('svc-card');
    for(var i = 0; i < cards.length; i++){
      var card = cards[i];
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', x + 'px');
      card.style.setProperty('--mouse-y', y + 'px');
    }
  };
})();


(function(){
  var nums = Array.prototype.slice.call(document.querySelectorAll('.step .num'));
  if(!nums.length) return;

  var ACTIVATION_RADIUS = 130; // px — how close the cursor needs to be to trigger the glow
  var MAX_OFFSET_PX = 26;      // how far off-center the glow sits when the cursor is at the edge of range
  var SCALE_MIN = 0.3;         // glow scale when cursor just enters range (roughly circle-sized)
  var SCALE_MAX = 1.15;        // glow scale when cursor is right on the circle — bleeds outside it
  var ticking = false;
  var lastEvent = null;

  function update(){
    ticking = false;
    if(!lastEvent) return;
    var cx = lastEvent.clientX, cy = lastEvent.clientY;
    var closest = null, closestDist = Infinity, closestData = null;

    nums.forEach(function(el){
      var r = el.getBoundingClientRect();
      var centerX = r.left + r.width / 2;
      var centerY = r.top + r.height / 2;
      var dx = cx - centerX;
      var dy = cy - centerY;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if(dist < closestDist){
        closestDist = dist;
        closest = el;
        closestData = { dx: dx, dy: dy, dist: dist };
      }
    });

    nums.forEach(function(el){
      if(el === closest && closestData.dist <= ACTIVATION_RADIUS){
        var proximity = 1 - (closestData.dist / ACTIVATION_RADIUS); // 0 = far edge, 1 = dead center
        var offsetPx = MAX_OFFSET_PX * (1 - proximity);
        var angle = Math.atan2(closestData.dy, closestData.dx);
        var tx = Math.cos(angle) * offsetPx;
        var ty = Math.sin(angle) * offsetPx;
        var scale = SCALE_MIN + (SCALE_MAX - SCALE_MIN) * proximity;
        el.style.setProperty('--tx', tx + 'px');
        el.style.setProperty('--ty', ty + 'px');
        el.style.setProperty('--gs', scale);
        el.classList.add('glow-active');
      } else {
        el.classList.remove('glow-active');
      }
    });
  }

  function onMove(e){
    lastEvent = e;
    if(!ticking){
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('mouseleave', function(){
    nums.forEach(function(el){ el.classList.remove('glow-active'); });
  });
})();

/* Tillägg: paketen går att öppna med tryck (mobil) och tangentbord */
(function(){
  document.querySelectorAll('.pkg-wrapper').forEach(function(wrapper){
    var items = Array.prototype.slice.call(wrapper.querySelectorAll('.pkg-item'));
    items.forEach(function(item, i){
      function open(){
        wrapper.setAttribute('data-active', String(i + 1));
        items.forEach(function(el){ el.classList.remove('active'); });
        item.classList.add('active');
      }
      item.addEventListener('click', open);
      item.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
    });
  });
})();
