const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxuMQIR-zeWJXPF_3M2j6-swlwDZP8von42Fv1jpdk2-yiQTeKXyUS9ypWUa0SXviQx/exec';
const PUNTO_REORDEN = 30;
let miGrafico = null;

async function cargarProductos() {

    const tbody = document.querySelector('#productosTable tbody');
    const select = document.getElementById('productoSelect');
    const alertContainer = document.getElementById('alertContainer');
    const listaAlertas = document.getElementById('listaAlertas');
    const noAlertsMsg = document.getElementById('noAlertsMsg');
    const kpiValorDoc = document.getElementById('kpiValorTotal');
    const kpiUnidadesDoc = document.getElementById('kpiTotalUnidades');
    const kpiAlertasDoc = document.getElementById('kpiAlertas');

    tbody.innerHTML = '<tr><td colspan="4">Cargando y calculando...</td></tr>';
    kpiValorDoc.innerText = "...";

    try {
        const response = await fetch(APPS_SCRIPT_URL);
        const data = await response.json();

        tbody.innerHTML = ''; 
        select.innerHTML = '<option value="" disabled selected>Seleccione un producto</option>';
        listaAlertas.innerHTML = '';

        let sumaDinero = 0;
        let sumaUnidades = 0;
        let contadorAlertas = 0;
        let hayAlertas = false;

        data.forEach(p => {
            const precio = parseFloat(p.precio);
            const stock = parseInt(p.stock);

            const row = `<tr>
                <td>${p.id}</td>
                <td><strong>${p.nombre}</strong></td>
                <td>$${precio.toFixed(2)}</td>
                <td>${stock}</td>
            </tr>`;
            tbody.innerHTML += row;

            const option = document.createElement('option');
            option.value = p.id;
            option.text = `${p.nombre} (Stock: ${stock})`;
            select.appendChild(option);

            sumaDinero += (precio * stock);
            sumaUnidades += stock;        

            if (stock < PUNTO_REORDEN) {
                hayAlertas = true;
                contadorAlertas++;
                listaAlertas.innerHTML += `<li class="alert-item">🚨 <strong>${p.nombre}</strong> está crítico: Quedan <strong>${stock}</strong> unidades.</li>`;
            }
        });

        if (hayAlertas) {
            alertContainer.style.display = 'block';
            noAlertsMsg.style.display = 'none';
        } else {
            alertContainer.style.display = 'none';
            noAlertsMsg.style.display = 'block';
        }

        kpiValorDoc.innerText = sumaDinero.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
        kpiUnidadesDoc.innerText = sumaUnidades;
        kpiAlertasDoc.innerText = contadorAlertas;

        kpiAlertasDoc.style.color = contadorAlertas > 0 ? '#dc3545' : '#28a745';

    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="4" style="color:red;">Error al conectar con Google Sheets. Revisa la URL.</td></tr>';
    }
}

document.getElementById('movimientoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.querySelector('.btn-move');
    const originalText = btn.innerText;
    btn.innerText = 'Procesando...'; btn.disabled = true;

    const datos = {
        accion: 'movimiento',
        idProducto: document.getElementById('productoSelect').value,
        cantidad: document.getElementById('cantidadMovimiento').value,
        tipo: document.getElementById('tipoMovimiento').value
    };

    try {
        await fetch(APPS_SCRIPT_URL, {
            method: 'POST', mode: 'no-cors',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(datos)
        });
        alert('✅ Movimiento registrado con éxito');
        document.getElementById('movimientoForm').reset();
        cargarProductos(); 
    } catch (error) {
        alert('Error de conexión');
    } finally {
        btn.innerText = originalText; btn.disabled = false;
    }
});

document.getElementById('nuevoProductoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.querySelector('.btn-save');
    const originalText = btn.innerText;
    btn.innerText = 'Guardando...'; btn.disabled = true;

    const nuevo = {
        nombre: document.getElementById('nombre').value,
        precio: document.getElementById('precio').value, 
        stock: document.getElementById('stock').value
    };

    try {
        await fetch(APPS_SCRIPT_URL, {
            method: 'POST', mode: 'no-cors',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(nuevo)
        });
        alert('✅ Producto creado con éxito');
        document.getElementById('nuevoProductoForm').reset();
        cargarProductos();
    } catch (error) {
        alert('Error al guardar');
    } finally {
        btn.innerText = originalText; btn.disabled = false;
    }
});

document.addEventListener('DOMContentLoaded', cargarProductos);