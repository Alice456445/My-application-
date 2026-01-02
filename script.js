document.addEventListener("DOMContentLoaded", () => {
  // === DOM элементы ===
  const createProjectBtn = document.getElementById("createProjectBtn");
  const projectGallery = document.getElementById("projectGallery");
  const projectsGrid = document.getElementById("projectsGrid");
  const createProjectScreen = document.getElementById("createProjectScreen");
  const workScreen = document.getElementById("workScreen");
  const newProjectName = document.getElementById("newProjectName");
  const newProjectDescription = document.getElementById("newProjectDescription");
  const createProjectDoneBtn = document.getElementById("createProjectDoneBtn");
  const backToGalleryBtn = document.getElementById("backToGalleryBtn");

  const beadOptionsContainer = document.querySelector(".bead-options");
  const addBeadBtn = document.getElementById("addBead");
  const braceletSVG = document.getElementById("bracelet");
  const beadList = document.getElementById("beadList");
  const materialList = document.getElementById("materialList");
  const addNewBeadBtn = document.getElementById("addNewBeadBtn");
  const newBeadNameInput = document.getElementById("newBeadName");
  const newBeadImageInput = document.getElementById("newBeadImage");

  let projects = [];
  let currentProject = null;
  let activeBead = null;
  let beadCounter = {};
  let materialCounter = {};
  let beadCount = 0;

  // === Создание нового проекта ===
  createProjectBtn.addEventListener("click", () => {
    projectGallery.classList.add("hidden");
    createProjectScreen.classList.remove("hidden");
  });

  createProjectDoneBtn.addEventListener("click", () => {
    const name = newProjectName.value.trim();
    const desc = newProjectDescription.value.trim();
    if (!name) return alert("Введите название проекта");

    const newProj = { name, desc, beads: [] };
    projects.push(newProj);
    currentProject = newProj;

    newProjectName.value = "";
    newProjectDescription.value = "";

    createProjectScreen.classList.add("hidden");
    workScreen.classList.remove("hidden");

    openProject(newProj);
    renderProjectGallery();
  });

  backToGalleryBtn.addEventListener("click", () => {
    workScreen.classList.add("hidden");
    projectGallery.classList.remove("hidden");
  });

  function renderProjectGallery() {
    projectsGrid.innerHTML = "";
    projects.forEach(proj => {
      const card = document.createElement("div");
      card.classList.add("project-card");
      card.innerHTML = `
        <img src="images/bead1.jpg" alt="миниатюра">
        <p>${proj.name}</p>
      `;
      card.addEventListener("click", () => {
        currentProject = proj;
        projectGallery.classList.add("hidden");
        workScreen.classList.remove("hidden");
        openProject(proj);
      });
      projectsGrid.appendChild(card);
    });
  }

  // === Галерея бусин ===
  function setupBeadGallery() {
    beadOptionsContainer.querySelectorAll(".bead-thumb").forEach(thumb => {
      thumb.addEventListener("click", () => {
        beadOptionsContainer.querySelectorAll(".bead-thumb").forEach(t => t.classList.remove("selected"));
        thumb.classList.add("selected");
        activeBead = thumb.getAttribute("data-src");
      });
    });
  }
  setupBeadGallery();

  // === Добавление новой бусины ===
  addNewBeadBtn.addEventListener("click", () => {
    const beadName = newBeadNameInput.value.trim();
    const file = newBeadImageInput.files[0];
    if (!beadName || !file) return alert("Введите название и выберите изображение.");

    const reader = new FileReader();
    reader.onload = function(e) {
      const imgSrc = e.target.result;
      const img = document.createElement("img");
      img.src = imgSrc;
      img.classList.add("bead-thumb");
      img.setAttribute("data-src", imgSrc);

      const beadPair = document.createElement("div");
      beadPair.classList.add("bead-pair");
      const span = document.createElement("span");
      span.textContent = beadName;
      beadPair.appendChild(img);
      beadPair.appendChild(span);
      beadOptionsContainer.appendChild(beadPair);

      img.addEventListener("click", () => {
        beadOptionsContainer.querySelectorAll(".bead-thumb").forEach(t => t.classList.remove("selected"));
        img.classList.add("selected");
        activeBead = img.getAttribute("data-src");
      });

      img.click();
    };
    reader.readAsDataURL(file);
    newBeadNameInput.value = "";
    newBeadImageInput.value = "";
  });

  // === Добавление бусины на холст ===
  addBeadBtn.addEventListener("click", () => {
    if (!activeBead) return alert("Выберите бусину!");
    const beadSize = 16;
    const spacing = 5;
    const x = beadCount * (beadSize * 2 + spacing) + 40;
    const y = 100;

    const beadGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    beadGroup.setAttribute("transform", `translate(${x},${y})`);
    beadGroup.dataset.beadType = activeBead;

    const image = document.createElementNS("http://www.w3.org/2000/svg", "image");
    image.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", activeBead);
    image.setAttribute("x", -beadSize);
    image.setAttribute("y", -beadSize);
    image.setAttribute("width", beadSize * 2);
    image.setAttribute("height", beadSize * 2);

    const border = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    border.setAttribute("cx", 0);
    border.setAttribute("cy", 0);
    border.setAttribute("r", beadSize);
    border.setAttribute("fill", "none");
    border.setAttribute("stroke", "#4f6fa8");
    border.setAttribute("stroke-width", "1.5");

    beadGroup.appendChild(image);
    beadGroup.appendChild(border);

    beadGroup.addEventListener("click", () => {
      braceletSVG.removeChild(beadGroup);
      beadCount--;
      const beadType = beadGroup.dataset.beadType;
      if (beadCounter[beadType] > 1) beadCounter[beadType]--;
      else delete beadCounter[beadType];

      if (materialCounter[beadType] > 1) materialCounter[beadType]--;
      else delete materialCounter[beadType];

      updateBeadList();
    });

    braceletSVG.appendChild(beadGroup);
    beadCount++;
    beadCounter[activeBead] = (beadCounter[activeBead] || 0) + 1;
    materialCounter[activeBead] = (materialCounter[activeBead] || 0) + 1;
    updateBeadList();
  });

  function updateBeadList() {
    beadList.innerHTML = "";
    for (let bead in beadCounter) {
      const li = document.createElement("li");
      li.innerHTML = `<img src="${bead}" width="20" height="20"> ${beadCounter[bead]} шт.`;
      beadList.appendChild(li);
    }

    materialList.innerHTML = "";
    for (let bead in materialCounter) {
      const li = document.createElement("li");
      li.textContent = `${bead} — ${materialCounter[bead]} шт.`;
      materialList.appendChild(li);
    }
  }

  function openProject(project) {
    beadCounter = {};
    materialCounter = {};
    beadCount = 0;
    braceletSVG.querySelectorAll("g").forEach(g => g.remove());
    updateBeadList();
  }
});