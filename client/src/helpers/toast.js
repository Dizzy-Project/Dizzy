import Toastify from "toastify-js";
import "toastify-js/src/toastify.css";

function showToast(message, accent) {
  Toastify({
    text: message,
    duration: 3000,
    gravity: "top",
    position: "right",
    stopOnFocus: true,
    style: {
      background: "#0F172A",
      color: "#F8FAFC",
      border: "1px solid #1E293B",
      borderLeft: `4px solid ${accent}`,
      boxShadow: "0 10px 30px rgb(0 0 0 / 0.35)",
    },
  }).showToast();
}

export function showError(message) {
  showToast(message || "Something went wrong", "#F43F5E");
}

export function showSuccess(message) {
  showToast(message, "#8B5CF6");
}
