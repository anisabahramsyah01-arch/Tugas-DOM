"use strict";
const STORAGE_KEY = "ruangrawat-patients-v1";
const patientList = document.getElementById("patient-list");
const patientForm = document.getElementById("patient-form");
const searchInput = document.getElementById("search-input");
const statusFilter = document.getElementById("status-filter");
const emptyState = document.getElementById("empty-state");
const formMessage = document.getElementById("form-message");
const samplePatients = [   {
  id: "p-1001", medicalRecord: "RM-2025-001", name: "Nadia Putri", visitDate: "2025-06-18", ward: "Anggrek", status: "complete"
}
,   {
  id: "p-1002", medicalRecord: "RM-2025-002", name: "Rizky Pratama", visitDate: "2025-06-18", ward: "ICU", status: "incomplete"
}
,   {
  id: "p-1003", medicalRecord: "RM-2025-003", name: "Siti Rahmawati", visitDate: "2025-06-17", ward: "Melati", status: "complete"
}
,   {
  id: "p-1004", medicalRecord: "RM-2025-004", name: "Budi Santoso", visitDate: "2025-06-17", ward: "Cendana", status: "incomplete"
}
,   {
  id: "p-1005", medicalRecord: "RM-2025-005", name: "Dewi Anggraini", visitDate: "2025-06-16", ward: "Anggrek", status: "complete"
}
];
function loadPatients() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(samplePatients));
    return samplePatients.slice();
  }
  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) {
    throw new Error("Format data pasien di penyimpanan browser tidak valid.");
  }
  return parsed;
}
let patients = loadPatients();
function savePatients() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}
function formatDate(dateString) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric"
  }
  )     .format(new Date(`${dateString}T00:00:00`));
}
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
function renderPatientRow(patient) {
  const row = document.createElement("tr");
  const patientCell = document.createElement("td");
  const patientWrap = makeElement("div", "patient-cell");
  const initials = patient.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  patientWrap.appendChild(makeElement("span", "patient-avatar", initials));
  const patientInfo = makeElement("div", "patient-info");
  patientInfo.appendChild(makeElement("strong", "", patient.name));
  patientInfo.appendChild(makeElement("small", "", patient.medicalRecord));
  patientWrap.appendChild(patientInfo);
  patientCell.appendChild(patientWrap);
  const dateCell = makeElement("td", "", formatDate(patient.visitDate));
  const wardCell = makeElement("td", "ward-label", patient.ward);
  const statusCell = document.createElement("td");
  const statusLabel = makeElement(     "span",     `table-status ${patient.status}`,     patient.status === "complete" ? "Lengkap" : "Belum lengkap"   );
  statusCell.appendChild(statusLabel);
  const actionsCell = document.createElement("td");
  const actions = makeElement("div", "row-actions");
  const statusSelect = document.createElement("select");
  statusSelect.setAttribute("aria-label", `Ubah status RME ${patient.name}`);
  statusSelect.dataset.action = "status";
  statusSelect.dataset.id = patient.id;
  [     {
    value: "incomplete", label: "Belum lengkap"
  }
  ,     {
    value: "complete", label: "Lengkap"
  }
  ].forEach((optionData) => {
    const option = document.createElement("option");
    option.value = optionData.value;
    option.textContent = optionData.label;
    option.selected = patient.status === optionData.value;
    statusSelect.appendChild(option);
  }
  );
  const deleteButton = makeElement("button", "delete-button", "×");
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = patient.id;
  deleteButton.setAttribute("aria-label", `Hapus data ${patient.name}`);
  actions.append(statusSelect, deleteButton);
  actionsCell.appendChild(actions);
  row.append(patientCell, dateCell, wardCell, statusCell, actionsCell);
  return row;
}
function renderPatients() {
  const query = searchInput.value.trim().toLocaleLowerCase("id-ID");
  const selectedStatus = statusFilter.value;
  const visiblePatients = patients.filter((patient) => {
    const matchesSearch = `${patient.name} ${patient.medicalRecord} ${patient.ward}`       .toLocaleLowerCase("id-ID").includes(query);
    return matchesSearch && (selectedStatus === "all" || patient.status === selectedStatus);
  }
  );
  patientList.replaceChildren();
  visiblePatients.forEach((patient) => {
    patientList.appendChild(renderPatientRow(patient));
  }
  );
  const isEmpty = visiblePatients.length === 0;
  emptyState.hidden = !isEmpty;
  document.getElementById("empty-title").textContent = patients.length === 0     ? "Belum ada data pasien"     : "Pasien tidak ditemukan";
  document.getElementById("empty-message").textContent = patients.length === 0     ? "Tambahkan pasien untuk mulai mengelola rekam medis."     : "Coba ubah kata kunci pencarian atau filter status.";
  document.getElementById("record-count").textContent = `${visiblePatients.length} dari ${patients.length} data`;
  document.getElementById("total-count").textContent = patients.length;
  document.getElementById("complete-count").textContent = patients.filter((patient) => patient.status === "complete").length;
  document.getElementById("incomplete-count").textContent = patients.filter((patient) => patient.status === "incomplete").length;
}
patientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.textContent = "";
  formMessage.classList.remove("success");
  if (!patientForm.reportValidity()) return;
  const formData = new FormData(patientForm);
  const medicalRecord = String(formData.get("medicalRecord")).trim();
  const name = String(formData.get("name")).trim();
  const visitDate = String(formData.get("visitDate"));
  const ward = String(formData.get("ward")).trim();
  if (patients.some((patient) => patient.medicalRecord.toLocaleLowerCase("id-ID") === medicalRecord.toLocaleLowerCase("id-ID"))) {
    formMessage.textContent = "No. Rekam Medis tersebut sudah terdaftar.";
    patientForm.elements.medicalRecord.focus();
    return;
  }
  patients.unshift({
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,     medicalRecord,     name,     visitDate,     ward,     status: String(formData.get("status"))
  }
  );
  savePatients();
  patientForm.reset();
  formMessage.textContent = "Data pasien berhasil disimpan.";
  formMessage.classList.add("success");
  searchInput.value = "";
  statusFilter.value = "all";
  renderPatients();
}
);
patientList.addEventListener("change", (event) => {
  const control = event.target;
  if (!(control instanceof HTMLSelectElement) || control.dataset.action !== "status") return;
  const patient = patients.find((item) => item.id === control.dataset.id);
  if (!patient) return;
  patient.status = control.value;
  savePatients();
  renderPatients();
}
);
patientList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action='delete']");
  if (!button) return;
  const patient = patients.find((item) => item.id === button.dataset.id);
  if (!patient || !window.confirm(`Hapus data pasien ${patient.name}?`)) return;
  patients = patients.filter((item) => item.id !== patient.id);
  savePatients();
  renderPatients();
}
);
searchInput.addEventListener("input", renderPatients);
statusFilter.addEventListener("change", renderPatients);
document.getElementById("today-label").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}
).format(new Date());
const visitDateInput = patientForm.elements.visitDate;
visitDateInput.max = new Date().toISOString().slice(0, 10);
renderPatients();