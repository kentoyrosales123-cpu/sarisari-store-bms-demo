const API = "";
const token = localStorage.getItem("token");

function money(n) {
  return (
    "₱" +
    Number(n || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
function showMessage(id, msg, bad = true) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = msg;
    el.style.color = bad ? "#dc2626" : "#16a34a";
  }
}
async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  const t = localStorage.getItem("token");
  if (t) headers.Authorization = `Bearer ${t}`;
  const res = await fetch(API + path, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json()
    : await res.text();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
function protectPage() {
  if (!localStorage.getItem("token")) location.href = "/login.html";
}
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  location.href = "/login.html";
}
function setUserName() {
  const u = JSON.parse(localStorage.getItem("user") || "{}");
  const el = document.getElementById("storeName");
  if (el) el.textContent = u.storeName || "Sari-Sari Store";
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const data = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.value, password: password.value }),
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      location.href = "/dashboard.html";
    } catch (err) {
      showMessage("message", err.message);
    }
  });
}
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const ownerName = document.getElementById("name").value.trim();
    const storeName = document.getElementById("storeName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    try {
      const data = await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: ownerName,
          storeName,
          email,
          password,
        }),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      location.href = "/dashboard.html";
    } catch (err) {
      showMessage("message", err.message);
    }
  });
}
