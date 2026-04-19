const reportForm = document.getElementById("report-form");
const trackForm = document.getElementById("track-form");
const anonymousCheckbox = document.getElementById("anonymous");
const identifiedFields = document.getElementById("identified-fields");
const submitResult = document.getElementById("submit-result");
const trackResult = document.getElementById("track-result");

const STORAGE_KEY = "ouvidoria_relatorios";

function readReports() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function generateProtocol() {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `OUV-${date}-${random}`;
}

function renderResult(target, message, ok = true) {
  target.classList.remove("hidden", "success", "error");
  target.classList.add(ok ? "success" : "error");
  target.textContent = message;
}

anonymousCheckbox.addEventListener("change", () => {
  identifiedFields.classList.toggle("hidden", anonymousCheckbox.checked);
});

reportForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const isAnonymous = anonymousCheckbox.checked;
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value.trim();
  const location = document.getElementById("location").value.trim();
  const studentName = document.getElementById("student-name").value.trim();
  const contact = document.getElementById("contact").value.trim();

  if (!description) {
    renderResult(submitResult, "Descreva o relato antes de enviar.", false);
    return;
  }

  const protocol = generateProtocol();
  const report = {
    protocol,
    category,
    description,
    location,
    anonymous: isAnonymous,
    studentName: isAnonymous ? "" : studentName,
    contact: isAnonymous ? "" : contact,
    status: "Recebido",
    createdAt: new Date().toISOString()
  };

  const reports = readReports();
  reports.push(report);
  saveReports(reports);

  reportForm.reset();
  anonymousCheckbox.checked = true;
  identifiedFields.classList.add("hidden");

  renderResult(
    submitResult,
    `Relato enviado com sucesso. Seu protocolo e: ${protocol}. Guarde este numero para acompanhar o status.`,
    true
  );
});

trackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const protocolInput = document.getElementById("protocol");
  const protocol = protocolInput.value.trim().toUpperCase();
  const reports = readReports();

  const found = reports.find((item) => item.protocol === protocol);

  if (!found) {
    renderResult(trackResult, "Protocolo nao encontrado. Confira e tente novamente.", false);
    return;
  }

  renderResult(
    trackResult,
    `Status: ${found.status}. Categoria: ${found.category}. Enviado em: ${new Date(found.createdAt).toLocaleString("pt-BR")}.`,
    true
  );
});
