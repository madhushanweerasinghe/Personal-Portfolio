// Mobile navigation
const nav = document.querySelector('#nav');
document.querySelector('#menuToggle').addEventListener('click', () => nav.classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
document.querySelector('#year').textContent = new Date().getFullYear();

// Scroll progress and current section indicator
const progress = document.querySelector('#progress');
const sections = [...document.querySelectorAll('main section[id]')];
function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${maxScroll > 0 ? scrollY / maxScroll * 100 : 0}%`;
  let current = 'home';
  sections.forEach(section => { if (scrollY >= section.offsetTop - 160) current = section.id; });
  document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
}
addEventListener('scroll', updateScroll, {passive:true}); updateScroll();

// Reveal content on scroll
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
}, {threshold:0.12});
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

// Gentle 3D tilt on your portrait
const visual = document.querySelector('#heroVisual');
const portrait = document.querySelector('#portraitFrame');
if (visual && portrait && matchMedia('(pointer:fine)').matches) {
  visual.addEventListener('pointermove', event => {
    const box = visual.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    portrait.style.transform = `rotateY(${-8 + x * 18}deg) rotateX(${-y * 12}deg) translateY(-4px)`;
  });
  visual.addEventListener('pointerleave', () => portrait.style.transform = 'rotateY(-8deg) rotateX(0deg)');
}

// Three.js animated star field and floating wireframe objects
(() => {
  const canvas = document.querySelector('#space');
  if (!canvas || !window.THREE || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 100);
  camera.position.z = 13;
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 680 ? 1.25 : 1.75));
  renderer.setSize(innerWidth, innerHeight);

  const count = innerWidth < 680 ? 260 : innerWidth < 1024 ? 520 : 900;
  const points = new Float32Array(count * 3);
  for (let i=0; i<count; i++) {
    points[i*3] = (Math.random()-.5)*38;
    points[i*3+1] = (Math.random()-.5)*25;
    points[i*3+2] = (Math.random()-.5)*28;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(points,3));
  const stars = new THREE.Points(geometry, new THREE.PointsMaterial({color:0x54baff,size:.035,transparent:true,opacity:.8}));
  scene.add(stars);

  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.3,.012,180,8,2,5),
    new THREE.MeshBasicMaterial({color:0x087dff,wireframe:true,transparent:true,opacity:.22}));
  knot.position.set(5.5,1.2,-3); scene.add(knot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1,.009,8,150),
    new THREE.MeshBasicMaterial({color:0x08cfff,transparent:true,opacity:.17}));
  ring.position.set(-6,-2.2,-4); ring.rotation.x=1.1; scene.add(ring);

  let px=0, py=0;
  addEventListener('pointermove', e => { px=(e.clientX/innerWidth-.5)*2; py=(e.clientY/innerHeight-.5)*2; }, {passive:true});
  addEventListener('resize', () => {
    camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 680 ? 1.25 : 1.75));
  });
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    stars.rotation.y=t*.008+px*.018; stars.rotation.x=py*.012;
    knot.rotation.x=t*.12; knot.rotation.y=t*.17; ring.rotation.z=t*.08;
    camera.position.x+=(px*.35-camera.position.x)*.018;
    camera.position.y+=(-py*.25-camera.position.y)*.018;
    camera.lookAt(0,0,0); renderer.render(scene,camera);
  }
  animate();
})();
