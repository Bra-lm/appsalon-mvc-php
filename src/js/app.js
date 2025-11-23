let paso = 1;
const pasoInicial = 1;
const pasoFinal = 3;

const cita = {
    id: '',
    nombre: "",
    fecha: "",
    hora: "",
    servicios: []
};

document.addEventListener("DOMContentLoaded", function () {
    iniciarApp();
});

function iniciarApp() {
    mostrarSeccion(); // muestra y oculta las secciones
    tabs(); // cambia la seccion cuando se presionen los tabs
    botonesPaginador(); // agrega o quita los botones de paginador
    paginaSiguiente();
    paginaAnterior();
    consultarAPI(); // consulta la API de PHP para obtener los servicios

    // No llamar a mostrarResumen() aquí; se llamará desde botonesPaginador cuando paso === 3

    // Inicializar handlers seguros (comprobar existencia antes)
    idCliente();
    nombreCliente();
    seleccionarFecha();
    seleccionarHora();

    mostrarResumen();
    // reservarCita y otras funciones que añaden listeners pueden llamarse aquí si existen
    if (typeof reservarCita === "function") reservarCita();
}

// ...existing code...
function mostrarSeccion() {
    const seccionAnterior = document.querySelector(".mostrar");
    if (seccionAnterior) seccionAnterior.classList.remove("mostrar");

    const pasoSelector = `#paso-${paso}`;
    const seccion = document.querySelector(pasoSelector);
    if (seccion) seccion.classList.add("mostrar");

    const tabAnterior = document.querySelector(".actual");
    if (tabAnterior) tabAnterior.classList.remove("actual");

    const tab = document.querySelector(`[data-paso="${paso}"]`);
    if (tab) tab.classList.add("actual");
}

function tabs() {
    const botones = document.querySelectorAll(".tabs button");
    botones.forEach((boton) => {
        boton.addEventListener("click", function (e) {
            const pasoClick = parseInt(e.currentTarget.dataset.paso);
            if (!isNaN(pasoClick)) {
                paso = pasoClick;
                mostrarSeccion();
                botonesPaginador();

                
            }
        });
    });
}

function botonesPaginador() {
    const paginaAnteriorBtn = document.querySelector("#anterior");
    const paginaSiguienteBtn = document.querySelector("#siguiente");

    // Proteger contra elementos ausentes
    if (!paginaAnteriorBtn || !paginaSiguienteBtn) return;

    if (paso === 1) {
        paginaAnteriorBtn.classList.add("ocultar");
        paginaSiguienteBtn.classList.remove("ocultar");
    } else if (paso === 3) {
        paginaAnteriorBtn.classList.remove("ocultar");
        paginaSiguienteBtn.classList.add("ocultar");
        
        mostrarResumen();
    } else {
        paginaAnteriorBtn.classList.remove("ocultar");
        paginaSiguienteBtn.classList.remove("ocultar");
    }
}

function paginaAnterior() {
    const paginaAnteriorBtn = document.querySelector("#anterior");
    if (!paginaAnteriorBtn) return;

    paginaAnteriorBtn.addEventListener("click", function () {
        if (paso <= pasoInicial) return;
        paso--;
        mostrarSeccion();
        botonesPaginador();
    });
}

function paginaSiguiente() {
    const paginaSiguienteBtn = document.querySelector("#siguiente");
    if (!paginaSiguienteBtn) return;

    paginaSiguienteBtn.addEventListener("click", function () {
        if (paso >= pasoFinal) return;
        paso++;
        mostrarSeccion();
        botonesPaginador();
    });
}

async function consultarAPI() {
    try {
        const url = "/api/servicios";
        const respuesta = await fetch(url);
        const servicios = await respuesta.json();
        mostrarServicios(servicios);
    } catch (error) {
        console.log(error);
    }
}

function mostrarServicios(servicios) {
    const listadoServicios = document.querySelector("#servicios");
    if (!listadoServicios) return;

    servicios.forEach(servicio => {
        const { id, nombre, precio } = servicio;

        const nombreServicio = document.createElement("p");
        nombreServicio.classList.add("nombre-servicio");
        nombreServicio.textContent = nombre;

        const precioServicio = document.createElement("p");
        precioServicio.classList.add("precio-servicio");
        precioServicio.textContent = `$ ${precio}`;

        const servicioDiv = document.createElement("div");
        servicioDiv.classList.add("servicio");
        servicioDiv.dataset.idServicio = id;
        servicioDiv.onclick = function() {
            seleccionarServicio(servicio);
        }

        servicioDiv.appendChild(nombreServicio);
        servicioDiv.appendChild(precioServicio);

        listadoServicios.appendChild(servicioDiv);
    });
}

function seleccionarServicio(servicio) {
    const { id } = servicio;
    const { servicios } = cita;
    const divServicio = document.querySelector(`[data-id-servicio="${id}"]`);
    if (!divServicio) return;

    if (servicios.some( agregado => agregado.id === id )) {
        cita.servicios = servicios.filter( agregado => agregado.id !== id );
        divServicio.classList.remove("seleccionado");
    } else {
        cita.servicios = [...servicios, servicio];
        divServicio.classList.add("seleccionado");
    }
}

function idCliente() {
    const inputId = document.querySelector("#id");
    if (!inputId) return;
    // actualizar el objeto cita en cada input
    inputId.addEventListener("input", function(e) {
        cita.id = e.target.value.trim();
    });
    // inicializar con valor actual si existe
    cita.id = inputId.value.trim() || "";
}

function nombreCliente() {
    const inputNombre = document.querySelector("#nombre");
    if (!inputNombre) return;
    // actualizar el objeto cita en cada input
    inputNombre.addEventListener("input", function(e) {
        cita.nombre = e.target.value.trim();
    });
    // inicializar con valor actual si existe
    cita.nombre = inputNombre.value.trim() || "";
}

function seleccionarFecha() {
    const inputFecha = document.querySelector("#fecha");
    if (!inputFecha) return;

    inputFecha.addEventListener("input", function(e) {
        const fechaValor = e.target.value;
        if (!fechaValor) {
            cita.fecha = "";
            return;
        }

        const dia = new Date(fechaValor).getUTCDay();
        if ([0,6].includes(dia)) {
            e.target.value = "";
            mostrarAlerta('Fines de semana no son permitidos', 'error', '#paso-2 .formulario');
            cita.fecha = "";
        } else {
            cita.fecha = fechaValor;
        }
    });
}

function seleccionarHora() {
    const inputHora = document.querySelector("#hora");
    if (!inputHora) return;

    inputHora.addEventListener("input", function(e) {
        const horaCita = e.target.value;
        const hora = horaCita.split(":")[0];
        if (hora < 10 || hora > 18) {
            e.target.value = "";
            mostrarAlerta('Hora no válida, debe ser entre 10:00 y 18:00', 'error', '#paso-2 .formulario');
        }else{
            cita.hora = e.target.value;
        }


    });

    cita.hora = inputHora.value || "";
}

function mostrarAlerta(mensaje, tipo = 'error', selector = '.formulario') {
    const contenedor = document.querySelector(selector);
    if (!contenedor) return;

    // eliminar alerta previa en ese contenedor (evita duplicados)
    const alertaPrevia = contenedor.querySelector('.alerta');
    if (alertaPrevia) alertaPrevia.remove();

    const alerta = document.createElement('div');
    alerta.className = `alerta ${tipo}`;
    alerta.textContent = mensaje;

    contenedor.appendChild(alerta);

    setTimeout(() => {
        alerta.remove();
    }, 3000);
}

function mostrarResumen() {
    const resumen = document.querySelector(".contenido-resumen");
    if (!resumen) return;

    // limpiar contenido previo
    resumen.innerHTML = '';

    // validar datos: nombre, fecha, hora y al menos un servicio
    if (!cita.nombre || !cita.fecha || !cita.hora || cita.servicios.length === 0) {
        mostrarAlerta("Faltan datos de servicios, fecha u hora", "error", ".contenido-resumen");
        return;
    }

    // Encabezado
    const heading = document.createElement('h3');
    heading.textContent = 'Resumen de la Cita';
    resumen.appendChild(heading);

   

    // Servicios (etiqueta en span, cada servicio en p dentro del contenedor-servicios)
    const bloqueServicios = document.createElement('div');
    bloqueServicios.className = 'contenido-resumen';
    const labelServicios = document.createElement('span');
    labelServicios.className = 'label-resumen';
    labelServicios.textContent = 'Servicios:';
    bloqueServicios.appendChild(labelServicios);

    const contenedorServicios = document.createElement('div');
    contenedorServicios.className = 'contenedor-servicios';

    let total = 0;
    cita.servicios.forEach(s => {
        const servicioP = document.createElement('p');
        servicioP.className = 'contenedor-servicio';
        servicioP.textContent = `${s.nombre} — $ ${s.precio}`;
        contenedorServicios.appendChild(servicioP);
        total += Number(s.precio) || 0;
    });

    bloqueServicios.appendChild(contenedorServicios);
    resumen.appendChild(bloqueServicios);

    // Total 
    const bloqueTotal = document.createElement('div');
    bloqueTotal.className = 'total-resumen';
    const labelTotal = document.createElement('span');
    labelTotal.className = 'label-resumen';
    labelTotal.textContent = 'Total:';
    const valorTotal = document.createElement('p');
    valorTotal.className = 'valor-resumen';
    valorTotal.textContent = `$ ${total}`;
    bloqueTotal.appendChild(labelTotal);
    bloqueTotal.appendChild(valorTotal);
    resumen.appendChild(bloqueTotal);

     // Nombre
    const bloqueNombre = document.createElement('div');
    bloqueNombre.className = 'dato-resumen';
    const labelNombre = document.createElement('span');
    labelNombre.className = 'label-resumen';
    labelNombre.textContent = 'Nombre:';
    const valorNombre = document.createElement('p');
    valorNombre.className = 'valor-resumen';
    valorNombre.textContent = cita.nombre;
    bloqueNombre.appendChild(labelNombre);
    bloqueNombre.appendChild(valorNombre);
    resumen.appendChild(bloqueNombre);

    // Fecha
    const bloqueFecha = document.createElement('div');
    bloqueFecha.className = 'dato-resumen';
    const labelFecha = document.createElement('span');
    labelFecha.className = 'label-resumen';
    labelFecha.textContent = 'Fecha:';
    const valorFecha = document.createElement('p');
    valorFecha.className = 'valor-resumen';
    valorFecha.textContent = cita.fecha;
    bloqueFecha.appendChild(labelFecha);
    bloqueFecha.appendChild(valorFecha);
    resumen.appendChild(bloqueFecha);

    // Hora
    const bloqueHora = document.createElement('div');
    bloqueHora.className = 'dato-resumen';
    const labelHora = document.createElement('span');
    labelHora.className = 'label-resumen';
    labelHora.textContent = 'Hora:';
    const valorHora = document.createElement('p');
    valorHora.className = 'valor-resumen';
    valorHora.textContent = cita.hora;
    bloqueHora.appendChild(labelHora);
    bloqueHora.appendChild(valorHora);
    resumen.appendChild(bloqueHora);

    // botón confirmar
    const btn = document.createElement('button');
    btn.classList.add('boton');
    btn.textContent = 'Confirmar Cita';
    btn.onclick = reservarCita;

    resumen.appendChild(btn);
}

async function reservarCita() {
    const { nombre, fecha, hora, servicios, id } = cita;
    const idServicios = cita.servicios.map( s => s.id );

    const datos = new FormData();
    datos.append('fecha', fecha);
    datos.append('hora', hora);
    datos.append('usuarioId', id);
    datos.append('servicios', idServicios);
    

    //peticion hacia la api
    const url = '/api/citas';

    const respuesta = await fetch(url, {
        method: 'POST',
        body: datos   
    });
    const resultado = await respuesta.json();

    if (resultado.resultado) {
        Swal.fire(
            'Cita creada',
            'Tu cita se ha creado correctamente',
            'success'
        ).then(() => {
            window.location.reload();
        });
    } else {
        Swal.fire(
            'Error',
            'Hubo un error al crear la cita',
            'error'
        );
    }
}