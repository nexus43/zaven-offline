
const $ = id => document.getElementById(id);

let notes = JSON.parse(localStorage.getItem("zaven_notes") || "[]");
let files = JSON.parse(localStorage.getItem("zaven_files") || "[]");

function saveData() {
  localStorage.setItem("zaven_notes", JSON.stringify(notes));
  localStorage.setItem("zaven_files", JSON.stringify(files));
  updateStats();
}

function updateStats() {
  $("noteCount").textContent = notes.length;
  $("fileCount").textContent = files.length;
}

function navigate(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav").forEach(b => b.classList.remove("active"));

  $(page).classList.add("active");

  const button = document.querySelector(`[data-page="${page}"]`);
  if (button) button.classList.add("active");

  const titles = {
    home: "Início",
    notes: "Bloco de notas",
    library: "Biblioteca",
    tools: "Ferramentas"
  };

  $("pageTitle").textContent = titles[page];
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.open));
});

function renderNotes() {
  $("notesList").innerHTML = "";

  notes.forEach((note, index) => {
    const item = document.createElement("div");
    item.className = "saved-item";

    const title = document.createElement("strong");
    title.textContent = note.title;

    const content = document.createElement("div");
    content.textContent = note.content.slice(0, 65);

    const remove = document.createElement("button");
    remove.textContent = "Excluir";

    remove.addEventListener("click", () => {
      notes.splice(index, 1);
      saveData();
      renderNotes();
    });

    const info = document.createElement("div");
    info.append(title, content);
    item.append(info, remove);
    $("notesList").append(item);
  });
}

$("saveNote").addEventListener("click", () => {
  const title = $("noteTitle").value.trim();
  const content = $("noteContent").value.trim();

  if (!title || !content) {
    alert("Preencha o título e o conteúdo.");
    return;
  }

  notes.push({ title, content });
  saveData();
  renderNotes();

  $("noteTitle").value = "";
  $("noteContent").value = "";

  alert("Anotação salva!");
});

$("clearNote").addEventListener("click", () => {
  $("noteTitle").value = "";
  $("noteContent").value = "";
});

function renderFiles() {
  $("fileList").innerHTML = "";

  files.forEach((file, index) => {
    const item = document.createElement("div");
    item.className = "saved-item";

    const info = document.createElement("span");
    info.textContent = file.name + " (" + Math.round(file.size / 1024) + " KB)";

    const remove = document.createElement("button");
    remove.textContent = "Excluir";

    remove.addEventListener("click", () => {
      files.splice(index, 1);
      saveData();
      renderFiles();
    });

    item.append(info, remove);
    $("fileList").append(item);
  });
}

$("fileInput").addEventListener("change", async event => {
  for (const file of event.target.files) {
    if (file.size > 5 * 1024 * 1024) {
      alert(file.name + " ultrapassa o limite de 5 MB.");
      continue;
    }

    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    }).catch(() => null);

    if (data) {
      files.push({
        name: file.name,
        size: file.size,
        data
      });
    }
  }

  saveData();
  renderFiles();
  event.target.value = "";
});

$("wordText").addEventListener("input", () => {
  const text = $("wordText").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  $("wordCount").textContent = words;
  $("charCount").textContent = text.length;
});

$("generatePassword").addEventListener("click", () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*";
  const random = new Uint32Array(20);
  crypto.getRandomValues(random);

  const password = Array.from(random, n => chars[n % chars.length]).join("");
  $("passwordResult").textContent = password;
});

$("copyPassword").addEventListener("click", async () => {
  const password = $("passwordResult").textContent;

  if (password === "Sua senha aparecerá aqui.") return;

  try {
    await navigator.clipboard.writeText(password);
    alert("Senha copiada!");
  } catch {
    alert("Não foi possível copiar automaticamente.");
  }
});

function updateConnection() {
  const online = navigator.onLine;

  $("connectionStatus").textContent = online ? "Conectado" : "Offline";
  $("internetCard").textContent = online ? "Online" : "Offline";
  document.querySelector(".dot").style.background = online ? "#36cf8a" : "#e3aa3b";
}

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

function updateClock() {
  $("clock").textContent = new Date().toLocaleTimeString("pt-BR");
}

setInterval(updateClock, 1000);
updateClock();
updateConnection();
updateStats();
renderNotes();
renderFiles();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(console.error);
}
