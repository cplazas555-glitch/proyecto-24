
// Seleccionamos los elementos del HTML
const btnAgregar = document.getElementById("btnAgregar");
const selectorImagen = document.getElementById("selectorImagen");

const listaHistorias = document.getElementById("listaHistorias");
const contadorHistorias = document.getElementById("contadorHistorias");
const mensaje = document.getElementById("mensaje");

// Elementos del visor
const visor = document.getElementById("visor");
const imagenHistoria = document.getElementById("imagenHistoria");
const fechaHistoria = document.getElementById("fechaHistoria");

const btnCerrar = document.getElementById("btnCerrar");
const btnAnterior = document.getElementById("btnAnterior");
const btnSiguiente = document.getElementById("btnSiguiente");

const barrasProgreso = document.getElementById("barrasProgreso");
const zonaDeslizar = document.getElementById("zonaDeslizar");


// Tiempo que dura una historia
// Para probar, puedes cambiarlo por 30 * 1000 (30 segundos)
const DURACION_HISTORIA = 24 * 60 * 60 * 1000;

// Tiempo que se muestra cada historia
const DURACION_VISOR = 3000;

// Nombre que tendrá el almacenamiento
const CLAVE_HISTORIAS = "misHistorias";


// Cargamos las historias guardadas
let historias = [];

try {
    historias = JSON.parse(localStorage.getItem(CLAVE_HISTORIAS)) || [];
} catch (error) {
    historias = [];
}


// Variables para controlar el visor
let indiceHistoria = 0;
let temporizador = null;
let inicioToque = 0;


// Guardar las historias en localStorage
function guardarHistorias() {

    try {

        localStorage.setItem(
            CLAVE_HISTORIAS,
            JSON.stringify(historias)
        );

        return true;

    } catch (error) {

        mostrarMensaje(
            "No hay suficiente espacio para guardar la imagen.",
            "error"
        );

        console.error(error);

        return false;
    }
}


// Mostrar mensajes
function mostrarMensaje(texto, tipo) {

    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;

}


// Eliminar las historias que ya cumplieron 24 horas
function eliminarHistoriasVencidas() {

    const cantidadAnterior = historias.length;

    historias = historias.filter(function(historia) {

        return Date.now() < historia.fechaExpiracion;

    });

    // Si eliminamos alguna historia, guardamos los cambios
    if (historias.length !== cantidadAnterior) {

        guardarHistorias();

        mostrarHistorias();

        // Cerramos el visor si alguna historia venció
        if (!visor.hidden) {
            cerrarVisor();
        }
    }
}


// Convertir la imagen y ajustar sus dimensiones
function convertirImagen(archivo) {

    return new Promise(function(resolve, reject) {

        const direccionTemporal = URL.createObjectURL(archivo);

        const imagen = new Image();

        imagen.onload = function() {

            // Calculamos el tamaño máximo permitido
            const anchoMaximo = 1080;
            const altoMaximo = 1920;

            // Evitamos que la imagen supere esos límites
            const escala = Math.min(
                anchoMaximo / imagen.width,
                altoMaximo / imagen.height,
                1
            );

            // Calculamos las nuevas dimensiones
            const nuevoAncho = Math.round(imagen.width * escala);
            const nuevoAlto = Math.round(imagen.height * escala);

            // Creamos un canvas para ajustar la imagen
            const canvas = document.createElement("canvas");

            canvas.width = nuevoAncho;
            canvas.height = nuevoAlto;

            const contexto = canvas.getContext("2d");

            // Dibujamos la imagen con su nuevo tamaño
            contexto.fillStyle = "white";
            contexto.fillRect(0, 0, nuevoAncho, nuevoAlto);

            contexto.drawImage(
                imagen,
                0,
                0,
                nuevoAncho,
                nuevoAlto
            );

            // Convertimos la imagen a Base64
            const imagenBase64 = canvas.toDataURL(
                "image/jpeg",
                0.8
            );

            // Liberamos la imagen temporal
            URL.revokeObjectURL(direccionTemporal);

            resolve(imagenBase64);
        };

        imagen.onerror = function() {

            URL.revokeObjectURL(direccionTemporal);

            reject(new Error("No se pudo cargar la imagen."));

        };

        imagen.src = direccionTemporal;

    });

}


// Botón para agregar historias
btnAgregar.addEventListener("click", function() {

    selectorImagen.click();

});


// Cuando seleccionamos una imagen
selectorImagen.addEventListener("change", async function() {

    const archivo = selectorImagen.files[0];

    if (!archivo) {
        return;
    }

    // Comprobamos que sea una imagen
    if (!archivo.type.startsWith("image/")) {

        mostrarMensaje("Selecciona una imagen válida.", "error");

        selectorImagen.value = "";

        return;
    }

    try {

        mostrarMensaje("Guardando tu historia...", "");

        // Convertimos y ajustamos la imagen
        const imagenBase64 = await convertirImagen(archivo);

        // Obtenemos la fecha actual
        const fechaActual = Date.now();

        // Creamos una nueva historia
        const nuevaHistoria = {

            id: fechaActual + Math.random(),

            imagen: imagenBase64,

            fechaCreacion: fechaActual,

            fechaExpiracion: fechaActual + DURACION_HISTORIA

        };

        // Agregamos la historia al arreglo
        historias.push(nuevaHistoria);

        // Guardamos la historia
        if (!guardarHistorias()) {

            historias.pop();

            return;
        }

        // Actualizamos la lista
        mostrarHistorias();

        mostrarMensaje("¡Tu historia se publicó correctamente!", "exito");

    } catch (error) {

        console.error(error);

        mostrarMensaje("No se pudo guardar la imagen.", "error");

    }

    // Limpiamos el selector
    selectorImagen.value = "";

});


// Mostrar las historias en la pantalla
function mostrarHistorias() {

    // Eliminamos las miniaturas anteriores
    const tarjetas = document.querySelectorAll(".boton-historia");

    tarjetas.forEach(function(tarjeta) {
        tarjeta.remove();
    });

    // Actualizamos el contador
    contadorHistorias.textContent =
        historias.length + (historias.length === 1 ? " historia" : " historias");


    // Creamos una tarjeta para cada historia
    historias.forEach(function(historia, indice) {

        // Creamos el botón
        const boton = document.createElement("button");

        boton.classList.add("boton-historia");

        boton.type = "button";

        boton.setAttribute("aria-label", "Ver historia " + (indice + 1));


        // Creamos el círculo de la historia
        const circulo = document.createElement("div");

        circulo.classList.add("miniatura-historia");


        // Creamos la imagen
        const imagen = document.createElement("img");

        imagen.src = historia.imagen;

        imagen.alt = "Miniatura de historia";


        // Creamos el texto
        const texto = document.createElement("span");

        texto.classList.add("texto-historia");

        texto.textContent = "Historia " + (indice + 1);


        // Agregamos los elementos
        circulo.appendChild(imagen);

        boton.appendChild(circulo);

        boton.appendChild(texto);


        // Al hacer clic mostramos la historia
        boton.addEventListener("click", function() {

            abrirVisor(indice);

        });


        // Agregamos la tarjeta a la lista
        listaHistorias.appendChild(boton);

    });

    // Mostramos un mensaje según las historias disponibles
    if (historias.length === 0) {

        mostrarMensaje("Todavía no tienes historias. ¡Agrega tu primera imagen!", "");

    } else {

        mostrarMensaje("Presiona una historia para verla.", "");

    }

}


// Crear las barras de progreso
function crearBarrasProgreso() {

    // Limpiamos las barras anteriores
    barrasProgreso.innerHTML = "";

    // Creamos una barra para cada historia
    historias.forEach(function() {

        const barra = document.createElement("div");

        barra.classList.add("barra-progreso");

        const progreso = document.createElement("span");

        barra.appendChild(progreso);

        barrasProgreso.appendChild(barra);

    });

}


// Abrir el visor
function abrirVisor(indice) {

    if (historias.length === 0) {
        return;
    }

    // Mostramos el visor
    visor.hidden = false;

    visor.setAttribute("aria-hidden", "false");

    // Creamos las barras
    crearBarrasProgreso();

    // Mostramos la historia seleccionada
    mostrarHistoria(indice);

}


// Mostrar una historia
function mostrarHistoria(indice) {

    // Detenemos el temporizador anterior
    clearInterval(temporizador);

    // Guardamos el índice actual
    indiceHistoria = indice;

    const historia = historias[indice];

    if (!historia) {
        cerrarVisor();
        return;
    }

    // Mostramos la imagen
    imagenHistoria.src = historia.imagen;

    // Mostramos cuándo fue publicada
    fechaHistoria.textContent = calcularTiempo(historia.fechaCreacion);


    // Reiniciamos las barras de progreso
    const barras = barrasProgreso.querySelectorAll("span");

    barras.forEach(function(barra, posicion) {

        if (posicion < indice) {

            barra.style.width = "100%";

        } else {

            barra.style.width = "0%";

        }

    });


    // Iniciamos el tiempo de visualización
    const inicio = Date.now();

    temporizador = setInterval(function() {

        // Calculamos cuánto tiempo ha pasado
        const tiempoPasado = Date.now() - inicio;

        // Calculamos el porcentaje
        const porcentaje = Math.min(
            (tiempoPasado / DURACION_VISOR) * 100,
            100
        );

        // Actualizamos la barra actual
        if (barras[indice]) {

            barras[indice].style.width = porcentaje + "%";

        }

        // Cuando llega al 100%, pasamos a la siguiente
        if (porcentaje >= 100) {

            clearInterval(temporizador);

            avanzarHistoria();

        }

    }, 30);

}


// Pasar a la siguiente historia
function avanzarHistoria() {

    if (indiceHistoria < historias.length - 1) {

        mostrarHistoria(indiceHistoria + 1);

    } else {

        cerrarVisor();

    }

}


// Volver a la historia anterior
function retrocederHistoria() {

    if (indiceHistoria > 0) {

        mostrarHistoria(indiceHistoria - 1);

    }

}


// Botón siguiente
btnSiguiente.addEventListener("click", function() {

    avanzarHistoria();

});


// Botón anterior
btnAnterior.addEventListener("click", function() {

    retrocederHistoria();

});


// Cerrar el visor
function cerrarVisor() {

    clearInterval(temporizador);

    visor.hidden = true;

    visor.setAttribute("aria-hidden", "true");

    imagenHistoria.src = "";

}


// Botón para cerrar
btnCerrar.addEventListener("click", function() {

    cerrarVisor();

});


// Permitir deslizar entre historias
zonaDeslizar.addEventListener("touchstart", function(evento) {

    inicioToque = evento.changedTouches[0].screenX;

}, { passive: true });


zonaDeslizar.addEventListener("touchend", function(evento) {

    const finalToque = evento.changedTouches[0].screenX;

    const diferencia = inicioToque - finalToque;

    // Comprobamos si el usuario deslizó suficiente
    if (Math.abs(diferencia) > 50) {

        // Evitamos que se genere un clic adicional
        evento.preventDefault();

        if (diferencia > 0) {

            avanzarHistoria();

        } else {

            retrocederHistoria();

        }

    }

}, { passive: false });


// Calcular cuánto tiempo ha pasado desde la publicación
function calcularTiempo(fecha) {

    const minutos = Math.floor((Date.now() - fecha) / 60000);

    if (minutos < 1) {
        return "Ahora";
    }

    if (minutos < 60) {
        return "Hace " + minutos + " min";
    }

    const horas = Math.floor(minutos / 60);

    return "Hace " + horas + (horas === 1 ? " hora" : " horas");

}


// Cerrar el visor con la tecla Escape
document.addEventListener("keydown", function(evento) {

    if (evento.key === "Escape" && !visor.hidden) {

        cerrarVisor();

    }

    if (evento.key === "ArrowRight" && !visor.hidden) {

        avanzarHistoria();

    }

    if (evento.key === "ArrowLeft" && !visor.hidden) {

        retrocederHistoria();

    }

});


// Revisar las historias vencidas al volver a la aplicación
window.addEventListener("focus", eliminarHistoriasVencidas);

document.addEventListener("visibilitychange", function() {

    if (!document.hidden) {
        eliminarHistoriasVencidas();
    }

});


// Revisar si alguna historia cumplió su tiempo
setInterval(function() {

    eliminarHistoriasVencidas();

}, 1000);


// Al iniciar la aplicación
eliminarHistoriasVencidas();

mostrarHistorias();
