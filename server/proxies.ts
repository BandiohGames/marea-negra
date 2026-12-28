// Redes por las que pasa una solicitud antes de llegar aquí. Cada una agrega su dirección al final de
// X-Forwarded-For; Express lo lee desde el final y se detiene en la primera que no esté en esta lista: esa es
// la del visitante. Lo que alguien invente queda antes, así que no sirve para saltarse los límites.
//   directo:    visitante, Cloudflare, red interna de Render
//   por la web: visitante, Cloudflare, salida de Render, Cloudflare, red interna de Render
export const PROXIES = [
  'loopback', 'uniquelocal',
  '74.220.48.0/20', // salidas de Render: por ahí el sitio estático le pasa /api a este servicio
  // Cloudflare: https://www.cloudflare.com/ips
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
  '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
  '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
  '2a06:98c0::/29', '2c0f:f248::/32',
];
