document.getElementById('loginForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Simulación de login: si contiene @cliente o @empleado
    if (username.includes('@cliente')) {
        // Redirigir a página de cliente
        window.location.href = 'cliente.html';
    } else if (username.includes('@empleado')) {
        // Redirigir a página de admin
        window.location.href = 'admin.html';
    } else {
        alert('Usuario no válido. Use @cliente o @empleado en el nombre de usuario.');
    }
});
