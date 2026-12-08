import Swal from "sweetalert2";

const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
});

export function showError(message) {
  Toast.fire({ icon: "error", title: message || "Something went wrong" });
}

export function showSuccess(message) {
  Toast.fire({ icon: "success", title: message });
}
