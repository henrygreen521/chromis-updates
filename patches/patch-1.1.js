// Make the taskbar Wi-Fi icon match the sign-in screen
const wifi = document.querySelector('#statusDetails svg.tray-icon');
if (wifi) {
  wifi.setAttribute('fill', 'currentColor');
  wifi.removeAttribute('stroke');
  wifi.removeAttribute('stroke-width');
  wifi.innerHTML = '<path d="M12 20.5 1.4 8.3A17 17 0 0 1 12 4.5c4 0 7.7 1.4 10.6 3.8z"/>';
}