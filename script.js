const objects = [
  { data: [1, 0, 0, 1, 0, 0], cls: "K1" },
  { data: [0, 1, 0, 0, 0, 1], cls: "K1" },
  { data: [0, 1, 0, 0, 1, 0], cls: "K1" },
  { data: [0, 0, 1, 0, 0, 0], cls: "K1" },
  { data: [0, 0, 0, 1, 1, 0], cls: "K1" },
  { data: [1, 1, 0, 1, 1, 0], cls: "K1" },
  { data: [1, 0, 1, 0, 0, 1], cls: "K2" },
  { data: [0, 1, 1, 1, 1, 1], cls: "K2" },
  { data: [0, 1, 1, 1, 0, 1], cls: "K2" },
  { data: [1, 1, 1, 1, 1, 0], cls: "K2" },
];

function similarity(a, b) {
  let same = 0;
  for (let i = 0; i < a.length; i++) if (a[i] === b[i]) same++;
  return same / a.length;
}

const form = document.getElementById("objectForm");
const resultText = document.getElementById("resultText");
const table = document.getElementById("similarityTable");
const tbody = table.querySelector("tbody");

let chart;

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const values = Array.from(form.querySelectorAll("input")).map((i) =>
    parseInt(i.value)
  );

  if (values.some((v) => v !== 0 && v !== 1)) {
    resultText.textContent = "❌ Faqat 0 yoki 1 kiriting!";
    resultText.style.color = "#ef4444";
    return;
  }

  let scores = { K1: 0, K2: 0 };
  let classCounts = { K1: 0, K2: 0 };
  let similarities = [];

  objects.forEach((obj, i) => {
    const sim = similarity(values, obj.data);
    scores[obj.cls] += sim;
    classCounts[obj.cls]++;
    similarities.push({ index: i + 1, cls: obj.cls, sim: sim });
  });

  // O‘rtacha qiymatlar (normalizatsiya)
  scores.K1 /= classCounts.K1;
  scores.K2 /= classCounts.K2;

  tbody.innerHTML = "";
  similarities.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.index}</td>
      <td>[${objects[s.index - 1].data.join(", ")}]</td>
      <td>${s.cls}</td>
      <td>${(s.sim * 100).toFixed(1)}%</td>
    `;
    tbody.appendChild(tr);
  });
  table.classList.remove("hidden");

  const predicted = scores.K1 > scores.K2 ? "K1 (1-sinf)" : "K2 (2-sinf)";
  resultText.textContent = `✅ Obyekt sinfi: ${predicted}`;
  resultText.style.color = "#facc15";

  const ctx = document.getElementById("chart").getContext("2d");
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["K1 sinfi", "K2 sinfi"],
      datasets: [
        {
          label: "O‘rtacha yaqinlik ballari",
          data: [scores.K1, scores.K2],
          backgroundColor: ["#38bdf8", "#facc15"],
          borderWidth: 2,
          borderColor: "#0f172a",
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: "Sinf bo‘yicha o‘rtacha o‘xshashlik ballari",
          color: "#e2e8f0",
        },
      },
      scales: {
        y: { beginAtZero: true, ticks: { color: "#e2e8f0" } },
        x: { ticks: { color: "#e2e8f0" } },
      },
    },
  });
});
