const URL_API = "http://localhost:8000/vehiculos";
const URL_CATALOGO = "http://localhost:8000/catalogo";

let listaVehiculos = [];
let catalogo = { marcas: {}, colores: {} };

const selectMarca = document.querySelector("#marca");
const selectModelo = document.querySelector("#modelo");
const selectColor = document.querySelector("#color");
const formulario = document.querySelector("#formularioVehiculo");
const tabla = document.querySelector("#tablaVehiculos");
const buscador = document.querySelector("#buscar");
const estado = document.querySelector("#estadoConexion");
const cantidad = document.querySelector("#cantidadResultados");
const anioMaximo = new Date().getFullYear() + 1;

document.querySelector("#anio").max = anioMaximo;

function mostrarMensaje(texto, tipo) {

    const mensaje = document.querySelector("#mensaje");
    mensaje.textContent = texto;
    mensaje.className = "mensaje-" + tipo;
}

function limpiarMensaje() {

    const mensaje = document.querySelector("#mensaje");
    mensaje.textContent = "";
    mensaje.className = "";
}

function procesarRespuesta(respuesta) {

    return respuesta.json()
        .catch(function () {

            throw new Error("Error del servidor: " + respuesta.status);

        })
        .then(datos => {

            if (!respuesta.ok) {

                if (typeof datos.detail === "string") {
                    throw new Error(datos.detail);
                }

                if (Array.isArray(datos.detail)) {
                    throw new Error("Los datos ingresados no son validos");
                }

                throw new Error("Error en la solicitud");
            }

            return datos;
        });
}

function obtenerVehiculos() {

    estado.textContent = "Conectando...";
    estado.className = "estado";
    cantidad.textContent = "Cargando vehículos...";

    return fetch(URL_API)
        .then(procesarRespuesta)
        .then(vehiculos => {

            listaVehiculos = vehiculos;
            buscarVehiculos();
            estado.textContent = "● Conectado";
            estado.className = "estado conectado";

        })
        .catch(error => {

            estado.textContent = "● Sin conexión";
            estado.className = "estado desconectado";
            listaVehiculos = [];
            tabla.innerHTML = "";
            cantidad.textContent = "No se pudieron cargar los vehículos";

            mostrarMensaje(error.message, "error");
        });
}

function agregarOpcion(select, valor, texto) {

    const opcion = document.createElement("option");
    opcion.value = valor;
    opcion.textContent = texto;
    select.appendChild(opcion);
}

function llenarMarcas() {

    selectMarca.innerHTML = "";
    agregarOpcion(selectMarca, "", "Seleccione una marca");

    for (let marca in catalogo.marcas) {
        agregarOpcion(selectMarca, marca, marca);
    }
}

function llenarColores() {

    selectColor.innerHTML = "";
    agregarOpcion(selectColor, "", "Seleccione un color");

    for (let color in catalogo.colores) {
        agregarOpcion(selectColor, color, color);
    }
}

function llenarModelos(marca) {

    selectModelo.innerHTML = "";
    agregarOpcion(selectModelo, "", "Seleccione un modelo");

    const modelos = catalogo.marcas[marca];

    if (!modelos) {
        selectModelo.disabled = true;
        return;
    }

    modelos.forEach(modelo => {
        agregarOpcion(selectModelo, modelo, modelo);
    });

    selectModelo.disabled = false;
}

function seleccionarValor(select, valor) {

    const existe = Array.from(select.options)
        .some(opcion => opcion.value === valor);

    if (!existe) {
        agregarOpcion(select, valor, valor);
    }

    select.value = valor;
}

function cargarCatalogo() {

    return fetch(URL_CATALOGO)
        .then(procesarRespuesta)
        .then(datos => {

            catalogo = datos;
            llenarMarcas();
            llenarColores();
            llenarModelos("");
        })
        .catch(error => {

            mostrarMensaje(
                "No se pudo cargar el catálogo: " + error.message,
                "error"
            );
        });
}

function obtenerColorVisual(color) {

    for (let nombre in catalogo.colores) {
        if (nombre.toLowerCase() === color.toLowerCase().trim()) {
            return catalogo.colores[nombre];
        }
    }

    return "#e2e8f0";
}

function mostrarVehiculos(vehiculos) {

    tabla.innerHTML = "";

    vehiculos.forEach(vehiculo => {

        const fila = document.createElement("tr");
        const id = document.createElement("td");
        id.textContent = vehiculo.id_vehiculo;
        const datosVehiculo = document.createElement("td");
        const informacion = document.createElement("div");
        informacion.className = "vehiculo-info";
        const datos = document.createElement("div");
        const marca = document.createElement("span");
        marca.textContent = vehiculo.marca;
        marca.className = "marca-auto";
        const modelo = document.createElement("span");
        modelo.textContent = vehiculo.modelo;
        modelo.className = "modelo-auto";
        datos.appendChild(marca);
        datos.appendChild(modelo);
        informacion.appendChild(datos);
        datosVehiculo.appendChild(informacion);
        const placa = document.createElement("td");
        const textoPlaca = document.createElement("span");
        textoPlaca.textContent = vehiculo.placa;
        textoPlaca.className = "placa-auto";
        placa.appendChild(textoPlaca);
        const anio = document.createElement("td");
        anio.textContent = vehiculo.anio;
        const color = document.createElement("td");
        const contenidoColor = document.createElement("div");
        contenidoColor.className = "color-auto";
        const circulo = document.createElement("span");
        circulo.className = "circulo-color";

        circulo.style.backgroundColor =
            obtenerColorVisual(vehiculo.color);

        const nombreColor = document.createElement("span");
        nombreColor.textContent = vehiculo.color;
        contenidoColor.appendChild(circulo);
        contenidoColor.appendChild(nombreColor);
        color.appendChild(contenidoColor);
        const acciones = document.createElement("td");
        const botones = document.createElement("div");
        botones.className = "acciones";
        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.textContent = "✎ Editar";
        btnEditar.className = "btn btn-editar";

        btnEditar.addEventListener("click", function () {
            editarVehiculo(vehiculo.id_vehiculo);
        });

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.textContent = "✕ Eliminar";
        btnEliminar.className = "btn btn-eliminar";

        btnEliminar.addEventListener("click", function () {

            eliminarVehiculo(vehiculo.id_vehiculo);
        });

        botones.appendChild(btnEditar);
        botones.appendChild(btnEliminar);
        acciones.appendChild(botones);
        fila.appendChild(id);
        fila.appendChild(datosVehiculo);
        fila.appendChild(placa);
        fila.appendChild(anio);
        fila.appendChild(color);
        fila.appendChild(acciones);
        tabla.appendChild(fila);
    });

    if (vehiculos.length === 0) {

        const fila = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = 6;
        celda.className = "sin-registros";
        celda.textContent = "No se encontraron vehículos";
        fila.appendChild(celda);
        tabla.appendChild(fila);
    }

    cantidad.textContent =
        "Mostrando " + vehiculos.length +
        " de " + listaVehiculos.length + " vehículos";
}

function buscarVehiculos() {

    const texto = buscador.value.toLowerCase().trim();
    const resultados = listaVehiculos.filter(vehiculo => {

        return vehiculo.placa.toLowerCase().includes(texto) ||
            vehiculo.marca.toLowerCase().includes(texto) ||
            vehiculo.modelo.toLowerCase().includes(texto);
    });

    mostrarVehiculos(resultados);
}

function obtenerDatosFormulario() {

    const vehiculo = {

        placa: document.querySelector("#placa").value.trim().toUpperCase(),
        marca: document.querySelector("#marca").value.trim(),
        modelo: document.querySelector("#modelo").value.trim(),
        anio: Number(document.querySelector("#anio").value),
        color: document.querySelector("#color").value.trim()
    };

    return vehiculo;
}

function validarFormulario(vehiculo) {

    if (vehiculo.placa === "" || vehiculo.marca === "" || vehiculo.modelo === "" || vehiculo.color === "" || document.querySelector("#anio").value === "") {

        mostrarMensaje(
            "Todos los campos son obligatorios",
            "error"
        );

        return false;
    }

    if (vehiculo.placa.length > 10 || vehiculo.marca.length > 50 ||  vehiculo.modelo.length > 50 ||  vehiculo.color.length > 30) {

        mostrarMensaje(
            "Uno de los campos supera la longitud permitida",
            "error"
        );

        return false;
    }


    if (!/^[A-Z]{3}-[0-9]{4}$/.test(vehiculo.placa)) {

        mostrarMensaje(
            "La placa debe tener el formato ABC-1234",
            "error"
        );

        return false;
    }

    if (!Number.isInteger(vehiculo.anio) || vehiculo.anio < 1950 || vehiculo.anio > anioMaximo) {
        
        mostrarMensaje(
            "Ingrese un año válido entre 1950 y " + anioMaximo,
            "error"
        );

        return false;
    }

    return true;
}

function registrarVehiculo(vehiculo) {

    return fetch(URL_API, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(vehiculo)

    })
        .then(procesarRespuesta)
        .then(datos => {

            limpiarFormulario();
            mostrarMensaje(datos.mensaje, "exito");
            buscador.value = "";

            return obtenerVehiculos();
        })
        .catch(error => {

            mostrarMensaje(error.message, "error");
        });
}

function editarVehiculo(id) {

    fetch(URL_API + "/" + id)
        .then(procesarRespuesta)
        .then(vehiculo => {

            document.querySelector("#idVehiculo").value = vehiculo.id_vehiculo;
            document.querySelector("#placa").value = vehiculo.placa;
            seleccionarValor(selectMarca, vehiculo.marca);
            llenarModelos(vehiculo.marca);
            selectModelo.disabled = false;
            seleccionarValor(selectModelo, vehiculo.modelo);
            document.querySelector("#anio").value = vehiculo.anio;
            seleccionarValor(selectColor, vehiculo.color);
            document.querySelector("#tituloFormulario").textContent = "Editar vehículo";
            document.querySelector("#btnGuardar").textContent = "Guardar cambios";
            document.querySelector("#btnLimpiar").textContent ="Cancelar edición";

            limpiarMensaje();

            document.querySelector("#panelFormulario").scrollIntoView({
                behavior: "smooth"
            });

        })
        .catch(error => {

            mostrarMensaje(error.message, "error");
        });
}

function actualizarVehiculo(id, vehiculo) {

    return fetch(URL_API + "/" + id, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(vehiculo)

    })
        .then(procesarRespuesta)
        .then(datos => {

            limpiarFormulario();
            mostrarMensaje(datos.mensaje, "exito");

            buscador.value = "";

            return obtenerVehiculos();
        })
        .catch(error => {

            mostrarMensaje(error.message, "error");
        });
}

function eliminarVehiculo(id) {

    const confirmar = window.confirm(
        "¿Está seguro de que desea eliminar este vehículo?"
    );

    if (confirmar === false) {

        return;
    }

    fetch(URL_API + "/" + id, {

        method: "DELETE"

    })
        .then(procesarRespuesta)
        .then(datos => {

            const idActual = document.querySelector("#idVehiculo").value;

            if (idActual === String(id)) {
                limpiarFormulario();
            }

            mostrarMensaje(datos.mensaje, "exito");
            obtenerVehiculos();
        })
        .catch(error => {

            mostrarMensaje(error.message, "error");
        });
}

function limpiarFormulario() {

    formulario.reset();

    llenarModelos("");
    document.querySelector("#idVehiculo").value = "";
    document.querySelector("#tituloFormulario").textContent = "Registrar vehículo";
    document.querySelector("#btnGuardar").textContent =  "+ Registrar vehículo";
    document.querySelector("#btnLimpiar").textContent = "Limpiar";
    limpiarMensaje();
}

formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();
    const vehiculo = obtenerDatosFormulario();
    const id = document.querySelector("#idVehiculo").value;

    if (!validarFormulario(vehiculo)) {

        return;
    }

    const boton = document.querySelector("#btnGuardar");
    boton.disabled = true;
    let peticion;

    if (id === "") {

        peticion = registrarVehiculo(vehiculo);

    } else {

        peticion = actualizarVehiculo(id, vehiculo);
    }

    peticion.finally(function () {
        boton.disabled = false;
    });
});

document.querySelector("#btnLimpiar")
    .addEventListener("click", function () {

        limpiarFormulario();
    });

document.querySelector("#btnActualizar")
    .addEventListener("click", function () {
        limpiarMensaje();
        obtenerVehiculos();
    });

buscador.addEventListener("input", function () {

    buscarVehiculos();
});

selectMarca.addEventListener("change", function () {

    llenarModelos(selectMarca.value);
});

cargarCatalogo().then(obtenerVehiculos);