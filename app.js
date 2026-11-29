
const SUPABASE_URL = "https://sxukjhxubweibypatjyj.supabase.co";
const SUPABASE_KEY = "sb_publishable_UTgIQaUJo4DJGhyWlCEB9g_kCWj1_yn";

const clienteSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// CARGAR INFRACCIONES

async function cargarInfracciones() {
    const { data, error } = await clienteSupabase
        .from("vial_infracciones")
        .select("*")
        .order("id");

    const tabla = document.getElementById("tablaInfracciones");

    if (error) {
        console.error("Error al cargar infracciones:", error.message);
        tabla.innerHTML = "<tr><td colspan='2'>No se pudieron cargar las infracciones.</td></tr>";
        return;
    }

    tabla.innerHTML = "";

    data.forEach(infraccion => {
        const fila = document.createElement("tr");
        const nombre = document.createElement("td");
        const descripcion = document.createElement("td");

        nombre.textContent = infraccion.nombre;
        descripcion.textContent = infraccion.descripcion;

        fila.appendChild(nombre);
        fila.appendChild(descripcion);
        tabla.appendChild(fila);
    });
}

// CARGAR REGLAMENTO

async function cargarReglamento() {
    const { data, error } = await clienteSupabase
        .from("vial_reglamento")
        .select("*")
        .order("id");

    const seccion = document.getElementById("reglamento");

    if (error) {
        console.error("Error al cargar reglamento:", error.message);
        return;
    }

    let contenedor = document.getElementById("reglamentoDatos");

    if (!contenedor) {
        contenedor = document.createElement("div");
        contenedor.id = "reglamentoDatos";
        contenedor.className = "row g-3 mt-3";
        seccion.appendChild(contenedor);
    }

    contenedor.innerHTML = "";

    data.forEach(regla => {
        const columna = document.createElement("div");
        columna.className = "col-md-4";

        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta";

        const titulo = document.createElement("h4");
        titulo.textContent = regla.titulo;

        const contenido = document.createElement("p");
        contenido.textContent = regla.contenido;

        const categoria = document.createElement("small");
        categoria.textContent = "Categoría: " + (regla.categoria || "General");

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(contenido);
        tarjeta.appendChild(categoria);

        columna.appendChild(tarjeta);
        contenedor.appendChild(columna);
    });
}

// CARGAR PREGUNTAS DEL CUESTIONARIO

async function cargarPreguntas() {
    const { data, error } = await clienteSupabase
        .from("vial_preguntas")
        .select("*")
        .order("id");

    const contenedor = document.querySelector("#cuestionario .cuestionario");

    if (error) {
        console.error("Error al cargar preguntas:", error.message);
        contenedor.textContent = "No se pudieron cargar las preguntas.";
        return;
    }

    contenedor.innerHTML = "";

    if (data.length === 0) {
        contenedor.textContent = "Todavía no hay preguntas registradas.";
        return;
    }

    const formulario = document.createElement("form");
    formulario.id = "formularioCuestionario";

    const titulo = document.createElement("h4");
    titulo.textContent = "Responde las siguientes preguntas";
    formulario.appendChild(titulo);

    data.forEach((pregunta, indice) => {
        const grupo = document.createElement("div");
        grupo.className = "mb-4";

        const texto = document.createElement("h5");
        texto.textContent = (indice + 1) + ". " + pregunta.pregunta;

        grupo.appendChild(texto);

        const opciones = [
            ["a", pregunta.opcion_a],
            ["b", pregunta.opcion_b],
            ["c", pregunta.opcion_c]
        ];

        opciones.forEach(([valor, contenido]) => {
            const etiqueta = document.createElement("label");
            etiqueta.className = "d-block mb-2";

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "pregunta_" + pregunta.id;
            radio.value = valor;
            radio.className = "me-2";

            etiqueta.appendChild(radio);
            etiqueta.appendChild(document.createTextNode(contenido));

            grupo.appendChild(etiqueta);
        });

        formulario.appendChild(grupo);
    });

    const boton = document.createElement("button");
    boton.type = "submit";
    boton.className = "btn btn-primary";
    boton.textContent = "Enviar respuestas";

    formulario.appendChild(boton);

    const resultado = document.createElement("h5");
    resultado.id = "resultado";
    resultado.className = "mt-3";

    formulario.addEventListener("submit", function(event) {
        event.preventDefault();

        let puntos = 0;
        let contestadas = 0;

        data.forEach(pregunta => {
            const seleccion = formulario.querySelector(
                'input[name="pregunta_' + pregunta.id + '"]:checked'
            );

            if (seleccion) {
                contestadas++;

                if (
                    seleccion.value.toLowerCase() ===
                    pregunta.respuesta_correcta.toLowerCase()
                ) {
                    puntos++;
                }
            }
        });

        if (contestadas < data.length) {
            resultado.textContent = "Contesta todas las preguntas.";
            return;
        }

        resultado.textContent =
            "Tu calificación es: " + puntos + " de " + data.length +
            " respuestas correctas.";

        boton.disabled = true;
    });

    formulario.appendChild(resultado);
    contenedor.appendChild(formulario);
}

// INICIO DE SESIÓN

function configurarLogin() {
    const formulario = document.getElementById("formularioLogin");

    if (!formulario) return;

    formulario.addEventListener("submit", function(event) {
        event.preventDefault();

        const mensaje = document.getElementById("mensajeLogin");

        mensaje.textContent =
            "El inicio de sesión estará disponible cuando configuremos la autenticación de Supabase.";
    });
}

// INICIAR EL SISTEMA

document.addEventListener("DOMContentLoaded", function() {
    cargarInfracciones();
    cargarReglamento();
    cargarPreguntas();
    configurarLogin();
});
