/* Partikelglob i bakgrunden på kontaktsidan. Stilen finns i style.css (.orb-layer, .orb-stage). */
(function () {
  const stage = document.querySelector("[data-orb]");
  if (!stage || stage.dataset.orbInitialized) return;
  stage.dataset.orbInitialized = "true";

  const isMobile = window.matchMedia("(max-width: 1024px)").matches;
  const total = isMobile ? 100 : 300;
  const orbRadius = 250;
  const colors = [190, 200, 210, 220, 230];
  const frag = document.createDocumentFragment();

  for (let i = 0; i < total; i++) {
    const particle = document.createElement("span");
    particle.className = "orb-particle";
    const z = Math.floor(Math.random() * 360);
    const y = Math.floor(Math.random() * 360);
    const hue = colors[Math.floor(Math.random() * colors.length)];
    const radius = orbRadius + Math.random() * 25;
    particle.style.setProperty("--angle-z", z + "deg");
    particle.style.setProperty("--neg-z", -z + "deg");
    particle.style.setProperty("--angle-y", y + "deg");
    particle.style.setProperty("--radius", radius + "px");
    particle.style.setProperty("--outer-radius", radius * 3 + "px");
    particle.style.backgroundColor = "hsla(" + hue + ", 100%, 65%, 1)";
    particle.style.animationDelay = i * 0.01 + "s";
    frag.appendChild(particle);
  }
  stage.appendChild(frag);
})();
