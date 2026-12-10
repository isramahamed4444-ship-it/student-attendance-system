
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const list = document.getElementById("studentList");
const search = document.getElementById("search");

const today = new Date().toLocaleDateString("en-CA");

document.getElementById("today").textContent = today;

let students = JSON.parse(
  localStorage.getItem("attendanceStudents") || "[]"
);

let attendance = JSON.parse(
  localStorage.getItem("attendance_" + today) || "{}"
);

function saveData() {
  localStorage.setItem(
    "attendanceStudents",
    JSON.stringify(students)
  );

  localStorage.setItem(
    "attendance_" + today,
    JSON.stringify(attendance)
  );
}

function render() {
  list.innerHTML = "";

  const query = search.value.toLowerCase();

  students
    .filter(student => student.name.toLowerCase().includes(query))
    .forEach(student => {
      const status = attendance[student.id] || "Not marked";

      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.textContent = student.name;

      const statusCell = document.createElement("td");
      const select = document.createElement("select");

      ["Not marked", "Present", "Absent"].forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
      });

      select.value = status;

      select.addEventListener("change", () => {
        attendance[student.id] = select.value;
        saveData();
        render();
      });

      statusCell.appendChild(select);

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");

      deleteButton.textContent = "Delete";
      deleteButton.className = "delete";

      deleteButton.addEventListener("click", () => {
        students = students.filter(s => s.id !== student.id);
        delete attendance[student.id];
        saveData();
        render();
      });

      actionCell.appendChild(deleteButton);

      row.append(nameCell, statusCell, actionCell);
      list.appendChild(row);
    });

  const total = students.length;
  const present = students.filter(
    s => attendance[s.id] === "Present"
  ).length;

  const absent = students.filter(
    s => attendance[s.id] === "Absent"
  ).length;

  const percentage = total
    ? Math.round((present / total) * 100)
    : 0;

  document.getElementById("total").textContent = total;
  document.getElementById("present").textContent = present;
  document.getElementById("absent").textContent = absent;
  document.getElementById("percentage").textContent =
    percentage + "%";
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const name = nameInput.value.trim();

  if (!name) return;

  const exists = students.some(
    s => s.name.toLowerCase() === name.toLowerCase()
  );

  if (exists) {
    alert("Student already exists!");
    return;
  }

  students.push({
    id: Date.now().toString(),
    name: name
  });

  saveData();
  nameInput.value = "";
  render();
});

search.addEventListener("input", render);

render();
